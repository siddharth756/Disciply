import {
  addDays,
  listDateRange,
  type CompletionWindow,
  type HabitDetailStats,
  type HabitDto,
  type HeatmapDay,
  type LogDto,
  type LogStatus,
  type OverviewStats,
  type StatsRange,
  type WeekdayStat,
  type WeeklyPoint,
} from '@proof/shared';

const isPositive = (status: string | undefined): boolean =>
  status === 'done' || status === 'followed';

export type LogStatusMap = ReadonlyMap<string, LogStatus>;

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function getWindowStart(startDate: string, today: string, windowDays?: number): string {
  if (windowDays === undefined) {
    return startDate;
  }
  const candidate = addDays(today, -(windowDays - 1));
  return candidate > startDate ? candidate : startDate;
}

/**
 * Computes completion % for a single habit over [windowStart, today].
 * Today is excluded while unmarked. Returns percentage = null when eligibleDays === 0.
 */
export function completion(
  startDate: string,
  today: string,
  logMap: LogStatusMap,
  windowDays?: number,
): CompletionWindow {
  if (startDate > today) {
    return { eligibleDays: 0, doneDays: 0, percentage: null };
  }

  const from = getWindowStart(startDate, today, windowDays);
  const days = listDateRange(from, today);

  let eligibleDays = 0;
  let doneDays = 0;

  for (const day of days) {
    const status = logMap.get(day);
    if (day === today && status === undefined) {
      continue;
    }
    eligibleDays++;
    if (isPositive(status)) {
      doneDays++;
    }
  }

  return {
    eligibleDays,
    doneDays,
    percentage: eligibleDays === 0 ? null : Math.round((doneDays / eligibleDays) * 100),
  };
}

/**
 * Consecutive done days ending today (if done) or yesterday (if today is unmarked).
 * Today marked missed => 0.
 */
export function currentStreak(startDate: string, today: string, logMap: LogStatusMap): number {
  if (startDate > today) {
    return 0;
  }

  const todayStatus = logMap.get(today);
  if (todayStatus === 'missed') {
    return 0;
  }

  let cursor = isPositive(todayStatus) ? today : addDays(today, -1);
  let streak = 0;

  while (cursor >= startDate) {
    if (!isPositive(logMap.get(cursor))) {
      break;
    }
    streak++;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

/**
 * Longest consecutive run of done days across [startDate, today].
 */
export function bestStreak(startDate: string, today: string, logMap: LogStatusMap): number {
  if (startDate > today) {
    return 0;
  }

  const days = listDateRange(startDate, today);
  let best = 0;
  let run = 0;

  for (const day of days) {
    if (isPositive(logMap.get(day))) {
      run++;
      if (run > best) {
        best = run;
      }
    } else {
      run = 0;
    }
  }

  return best;
}

/**
 * Total count of done days across [startDate, today].
 */
export function totalDone(startDate: string, today: string, logMap: LogStatusMap): number {
  if (startDate > today) {
    return 0;
  }

  let count = 0;
  for (const [day, status] of logMap.entries()) {
    if (day >= startDate && day <= today && isPositive(status)) {
      count++;
    }
  }
  return count;
}

/**
 * Day intensity = habits done / habits active on that day.
 */
export function dayIntensity(
  date: string,
  activeHabits: ReadonlyArray<Pick<HabitDto, 'id' | 'startDate'>>,
  logMapsByHabit: ReadonlyMap<string, LogStatusMap>,
): HeatmapDay {
  let activeCount = 0;
  let doneCount = 0;

  for (const habit of activeHabits) {
    if (habit.startDate <= date) {
      activeCount++;
      if (isPositive(logMapsByHabit.get(habit.id)?.get(date))) {
        doneCount++;
      }
    }
  }

  return {
    date,
    doneCount,
    activeCount,
    intensity: activeCount === 0 ? null : doneCount / activeCount,
  };
}

function buildLogMaps(logs: ReadonlyArray<LogDto>): Map<string, Map<string, LogStatus>> {
  const result = new Map<string, Map<string, LogStatus>>();
  for (const log of logs) {
    let map = result.get(log.habitId);
    if (!map) {
      map = new Map<string, LogStatus>();
      result.set(log.habitId, map);
    }
    map.set(log.date, log.status);
  }
  return result;
}

function aggregateCompletionForRange(
  activeHabits: ReadonlyArray<HabitDto>,
  logMapsByHabit: ReadonlyMap<string, LogStatusMap>,
  today: string,
  windowDays?: number,
): CompletionWindow {
  let eligibleDays = 0;
  let doneDays = 0;

  for (const habit of activeHabits) {
    const map = logMapsByHabit.get(habit.id) ?? new Map<string, LogStatus>();
    const c = completion(habit.startDate, today, map, windowDays);
    eligibleDays += c.eligibleDays;
    doneDays += c.doneDays;
  }

  return {
    eligibleDays,
    doneDays,
    percentage: eligibleDays === 0 ? null : Math.round((doneDays / eligibleDays) * 100),
  };
}

function rangeToDays(range: StatsRange): number | undefined {
  if (range === '7') return 7;
  if (range === '30') return 30;
  if (range === '90') return 90;
  return undefined;
}

function getWeekdayIndex(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(parts[0] ?? 0, (parts[1] ?? 1) - 1, parts[2] ?? 1));
  return dt.getUTCDay();
}

export function computeOverviewStats(
  allHabits: ReadonlyArray<HabitDto>,
  allLogs: ReadonlyArray<LogDto>,
  today: string,
  range: StatsRange,
): OverviewStats {
  const activeHabits = allHabits.filter((h) => h.archivedAt === null);
  const logMaps = buildLogMaps(allLogs);

  const windows = {
    '7': aggregateCompletionForRange(activeHabits, logMaps, today, 7),
    '30': aggregateCompletionForRange(activeHabits, logMaps, today, 30),
    '90': aggregateCompletionForRange(activeHabits, logMaps, today, 90),
    all: aggregateCompletionForRange(activeHabits, logMaps, today, undefined),
  };

  const selectedDays = rangeToDays(range);
  const selectedCompletion =
    range === 'all' ? windows.all : windows[range];

  // Previous 30 days comparison: [today - 59, today - 30]
  const prev30End = addDays(today, -30);
  const prev30Start = addDays(today, -59);
  let prevEligible = 0;
  let prevDone = 0;
  for (const habit of activeHabits) {
    if (habit.startDate > prev30End) continue;
    const from = habit.startDate > prev30Start ? habit.startDate : prev30Start;
    const map = logMaps.get(habit.id) ?? new Map<string, LogStatus>();
    for (const day of listDateRange(from, prev30End)) {
      prevEligible++;
      if (isPositive(map.get(day))) prevDone++;
    }
  }
  const prev30Pct = prevEligible === 0 ? null : Math.round((prevDone / prevEligible) * 100);
  const thirtyDayDeltaPoints =
    windows['30'].percentage !== null && prev30Pct !== null && prevEligible >= 15
      ? windows['30'].percentage - prev30Pct
      : null;

  // 365-day heatmap ending today
  const currentYear = today.slice(0, 4);
  const heatmapStart = `${currentYear}-01-01`;
  const heatmapEnd = `${currentYear}-12-31`;
  const heatmapDates = listDateRange(heatmapStart, heatmapEnd);
  const heatmap = heatmapDates.map((d) => dayIntensity(d, activeHabits, logMaps));

  // Overall streak: consecutive days where at least 1 active habit was active and all active habits were done
  let currentOverallStreak = 0;
  let bestOverallStreak = 0;
  let totalDoneAllTime = 0;

  if (activeHabits.length > 0) {
    const earliestStart = activeHabits.reduce(
      (min, h) => (h.startDate < min ? h.startDate : min),
      activeHabits[0]?.startDate ?? today,
    );

    const allDays = listDateRange(earliestStart, today);
    let run = 0;
    for (const day of allDays) {
      const intensity = dayIntensity(day, activeHabits, logMaps);
      totalDoneAllTime += intensity.doneCount;
      if (intensity.activeCount > 0 && intensity.doneCount === intensity.activeCount) {
        run++;
        if (run > bestOverallStreak) bestOverallStreak = run;
      } else {
        run = 0;
      }
    }

    const todayIntensity = dayIntensity(today, activeHabits, logMaps);
    const todayHasAnyLog = activeHabits.some((h) => logMaps.get(h.id)?.has(today));
    const todayAllDone =
      todayIntensity.activeCount > 0 && todayIntensity.doneCount === todayIntensity.activeCount;
    const todayAnyMissed = activeHabits.some((h) => logMaps.get(h.id)?.get(today) === 'missed');

    if (todayAnyMissed || (todayHasAnyLog && !todayAllDone)) {
      currentOverallStreak = 0;
    } else {
      let cursor = todayAllDone ? today : addDays(today, -1);
      while (cursor >= earliestStart) {
        const dInt = dayIntensity(cursor, activeHabits, logMaps);
        if (dInt.activeCount > 0 && dInt.doneCount === dInt.activeCount) {
          currentOverallStreak++;
          cursor = addDays(cursor, -1);
        } else {
          break;
        }
      }
    }
  }

  // Weekly series (last 12 weeks ending at today)
  const weeklySeries: WeeklyPoint[] = [];
  for (let w = 11; w >= 0; w--) {
    const weekEnd = addDays(today, -w * 7);
    const weekStart = addDays(weekEnd, -6);
    let wEligible = 0;
    let wDone = 0;
    for (const day of listDateRange(weekStart, weekEnd)) {
      for (const habit of activeHabits) {
        if (habit.startDate > day) continue;
        const status = logMaps.get(habit.id)?.get(day);
        if (day === today && status === undefined) continue;
        wEligible++;
        if (isPositive(status)) wDone++;
      }
    }
    weeklySeries.push({
      weekStart,
      eligibleDays: wEligible,
      doneDays: wDone,
      percentage: wEligible === 0 ? null : Math.round((wDone / wEligible) * 100),
    });
  }

  const habitRows = activeHabits.map((habit) => {
    const map = logMaps.get(habit.id) ?? new Map<string, LogStatus>();
    return {
      habitId: habit.id,
      name: habit.name,
      startDate: habit.startDate,
      archivedAt: habit.archivedAt,
      currentStreak: currentStreak(habit.startDate, today, map),
      bestStreak: bestStreak(habit.startDate, today, map),
      totalDone: totalDone(habit.startDate, today, map),
      completion: completion(habit.startDate, today, map, selectedDays),
    };
  });

  return {
    today,
    range,
    activeHabitCount: activeHabits.length,
    totalDoneAllTime,
    currentOverallStreak,
    bestOverallStreak,
    completion: selectedCompletion,
    windows,
    thirtyDayDeltaPoints,
    heatmap,
    weeklySeries,
    habits: habitRows,
  };
}

export function computeHabitDetailStats(
  habit: HabitDto,
  logs: ReadonlyArray<LogDto>,
  today: string,
): HabitDetailStats {
  const map = new Map<string, LogStatus>();
  for (const log of logs) {
    map.set(log.date, log.status);
  }

  const windows = {
    '7': completion(habit.startDate, today, map, 7),
    '30': completion(habit.startDate, today, map, 30),
    '90': completion(habit.startDate, today, map, 90),
    all: completion(habit.startDate, today, map, undefined),
  };

  const weekdayBuckets = WEEKDAY_LABELS.map((label, weekday) => ({
    weekday,
    label,
    eligibleDays: 0,
    doneDays: 0,
  }));

  if (habit.startDate <= today) {
    for (const day of listDateRange(habit.startDate, today)) {
      const status = map.get(day);
      if (day === today && status === undefined) continue;
      const wd = getWeekdayIndex(day);
      const bucket = weekdayBuckets[wd];
      if (bucket) {
        bucket.eligibleDays++;
        if (isPositive(status)) bucket.doneDays++;
      }
    }
  }

  const weekdays: WeekdayStat[] = weekdayBuckets.map((b) => ({
    weekday: b.weekday,
    label: b.label,
    eligibleDays: b.eligibleDays,
    doneDays: b.doneDays,
    percentage: b.eligibleDays === 0 ? null : Math.round((b.doneDays / b.eligibleDays) * 100),
  }));

  const withData = weekdays.filter((w) => w.percentage !== null);
  let bestWeekday: WeekdayStat | null = null;
  let weakestWeekday: WeekdayStat | null = null;

  for (const w of withData) {
    if (!bestWeekday || (w.percentage ?? 0) > (bestWeekday.percentage ?? 0)) {
      bestWeekday = w;
    }
    if (!weakestWeekday || (w.percentage ?? 0) < (weakestWeekday.percentage ?? 0)) {
      weakestWeekday = w;
    }
  }

  return {
    today,
    habit,
    currentStreak: currentStreak(habit.startDate, today, map),
    bestStreak: bestStreak(habit.startDate, today, map),
    totalDone: totalDone(habit.startDate, today, map),
    windows,
    bestWeekday,
    weakestWeekday,
    weekdays,
    logs: [...logs],
  };
}
