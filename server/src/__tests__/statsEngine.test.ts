import { describe, expect, it } from 'vitest';
import type { HabitDto, LogDto, LogStatus } from '@proof/shared';
import {
  bestStreak,
  completion,
  computeHabitDetailStats,
  computeOverviewStats,
  currentStreak,
  dayIntensity,
  totalDone,
  type LogStatusMap,
} from '../stats/statsEngine.js';

function makeMap(entries: Array<[string, LogStatus]>): LogStatusMap {
  return new Map(entries);
}

describe('Stats Engine (pure functions)', () => {
  const fixtureEntries: Array<[string, LogStatus]> = [
    ['2026-12-01', 'done'],
    ['2026-12-02', 'done'],
    ['2026-12-03', 'done'],
    ['2026-12-04', 'missed'],
    ['2026-12-05', 'done'],
    ['2026-12-06', 'done'],
    ['2026-12-07', 'done'],
    ['2026-12-08', 'done'],
    ['2026-12-09', 'done'],
  ];

  it('matches Episode 06 fixture with today unmarked (2026-12-10)', () => {
    const map = makeMap(fixtureEntries);
    const start = '2026-12-01';
    const today = '2026-12-10';

    expect(currentStreak(start, today, map)).toBe(5);
    expect(bestStreak(start, today, map)).toBe(5);
    expect(totalDone(start, today, map)).toBe(8);
    expect(completion(start, today, map).percentage).toBe(89);
    expect(completion(start, today, map, 7).percentage).toBe(83);
  });

  it('matches Episode 06 fixture with today done (2026-12-10)', () => {
    const map = makeMap([...fixtureEntries, ['2026-12-10', 'done']]);
    const start = '2026-12-01';
    const today = '2026-12-10';

    expect(currentStreak(start, today, map)).toBe(6);
    expect(bestStreak(start, today, map)).toBe(6);
    expect(totalDone(start, today, map)).toBe(9);
    expect(completion(start, today, map).percentage).toBe(90);
    expect(completion(start, today, map, 7).percentage).toBe(86);
  });

  it('handles new habit with 0 eligible days ("no data yet")', () => {
    const map = makeMap([]);
    const c = completion('2026-12-10', '2026-12-10', map);
    expect(c).toEqual({ eligibleDays: 0, doneDays: 0, percentage: null });
    expect(currentStreak('2026-12-10', '2026-12-10', map)).toBe(0);
    expect(bestStreak('2026-12-10', '2026-12-10', map)).toBe(0);
    expect(totalDone('2026-12-10', '2026-12-10', map)).toBe(0);
  });

  it('sets currentStreak to 0 when today is missed, while keeping totalDone', () => {
    const map = makeMap([...fixtureEntries, ['2026-12-10', 'missed']]);
    expect(currentStreak('2026-12-01', '2026-12-10', map)).toBe(0);
    expect(totalDone('2026-12-01', '2026-12-10', map)).toBe(8);
  });

  it('counts past unmarked days as not done and breaks streaks', () => {
    const map = makeMap([
      ['2026-12-01', 'done'],
      ['2026-12-03', 'done'],
    ]);
    expect(currentStreak('2026-12-01', '2026-12-04', map)).toBe(1);
    expect(bestStreak('2026-12-01', '2026-12-04', map)).toBe(1);
    expect(completion('2026-12-01', '2026-12-04', map)).toEqual({
      eligibleDays: 3,
      doneDays: 2,
      percentage: 67,
    });
  });

  it('handles month, year, and leap day boundaries', () => {
    const map = makeMap([
      ['2024-02-28', 'done'],
      ['2024-02-29', 'done'],
      ['2024-03-01', 'done'],
    ]);
    expect(currentStreak('2024-02-28', '2024-03-01', map)).toBe(3);

    const yearBoundary = makeMap([
      ['2025-12-30', 'done'],
      ['2025-12-31', 'done'],
      ['2026-01-01', 'done'],
    ]);
    expect(currentStreak('2025-12-30', '2026-01-01', yearBoundary)).toBe(3);
  });

  it('excludes archived habits from overview stats and computes weekday stats', () => {
    const activeHabit: HabitDto = {
      id: 'h1',
      name: 'Read',
      description: '',
      type: 'habit',
      goalId: null,
      startDate: '2026-12-01',
      archivedAt: null,
      order: 0,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    };
    const archivedHabit: HabitDto = {
      id: 'h2',
      name: 'Old Habit',
      description: '',
      type: 'habit',
      goalId: null,
      startDate: '2026-12-01',
      archivedAt: '2026-12-05T00:00:00.000Z',
      order: 1,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-05T00:00:00.000Z',
    };
    const logs: LogDto[] = [
      {
        id: 'l1',
        habitId: 'h1',
        date: '2026-12-01',
        status: 'done',
        note: '',
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
      {
        id: 'l2',
        habitId: 'h2',
        date: '2026-12-01',
        status: 'done',
        note: '',
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
    ];

    const overview = computeOverviewStats([activeHabit, archivedHabit], logs, '2026-12-02', '30');
    expect(overview.activeHabitCount).toBe(1);
    expect(overview.totalDoneAllTime).toBe(1);
    expect(overview.habits).toHaveLength(1);

    const detail = computeHabitDetailStats(activeHabit, logs.slice(0, 1), '2026-12-02');
    expect(detail.bestWeekday?.label).toBe('Tue');
    expect(detail.totalDone).toBe(1);

    const emptyIntensity = dayIntensity('2026-11-30', [activeHabit], new Map());
    expect(emptyIntensity.intensity).toBeNull();
  });
});
