import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getTodayInTimezone, type OverviewStats } from '@proof/shared';
import { App } from '../App.js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Proof Frontend (Auth, Today, Proof Dashboard)', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects unauthenticated users to /login and shows inline error on bad login', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/auth/me')) {
        return jsonResponse({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, 401);
      }
      if (url.endsWith('/api/auth/login')) {
        return jsonResponse(
          { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
          401,
        );
      }
      return jsonResponse({}, 404);
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Sign in to your ledger/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'a@b.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });
  });

  it('allows adding a habit, marking done, and rolls back on failed request', async () => {
    const today = getTodayInTimezone('Asia/Kolkata');
    const user = {
      id: 'u1',
      email: 'keyur@example.com',
      name: 'Keyur',
      timezone: 'Asia/Kolkata',
      createdAt: '2026-12-01T00:00:00.000Z',
    };
    const habits: Array<{
      id: string;
      name: string;
      startDate: string;
      archivedAt: null;
      order: number;
      createdAt: string;
      updatedAt: string;
    }> = [];

    let failNextPut = false;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';

      if (url.endsWith('/api/auth/me')) return jsonResponse({ user });
      if (url.endsWith('/api/habits') && method === 'GET') return jsonResponse({ habits });
      if (url.endsWith('/api/habits') && method === 'POST') {
        const created = {
          id: 'h1',
          name: 'Read 10 pages',
          startDate: today,
          archivedAt: null,
          order: 0,
          createdAt: '2026-12-28T00:00:00.000Z',
          updatedAt: '2026-12-28T00:00:00.000Z',
        };
        habits.push(created);
        return jsonResponse({ habit: created }, 201);
      }
      if (url.includes('/api/logs?')) return jsonResponse({ logs: [] });
      if (url.includes('/api/stats/overview')) {
        const stats: OverviewStats = {
          today,
          range: '30',
          activeHabitCount: habits.length,
          totalDoneAllTime: 0,
          currentOverallStreak: 0,
          bestOverallStreak: 0,
          completion: { eligibleDays: 0, doneDays: 0, percentage: null },
          windows: {
            '7': { eligibleDays: 0, doneDays: 0, percentage: null },
            '30': { eligibleDays: 0, doneDays: 0, percentage: null },
            '90': { eligibleDays: 0, doneDays: 0, percentage: null },
            all: { eligibleDays: 0, doneDays: 0, percentage: null },
          },
          thirtyDayDeltaPoints: null,
          heatmap: [{ date: today, doneCount: 0, activeCount: habits.length, intensity: 0 }],
          weeklySeries: [],
          habits: [],
        };
        return jsonResponse(stats);
      }
      if (url.includes('/logs/') && method === 'PUT') {
        if (failNextPut) {
          return jsonResponse({ error: { code: 'SERVER_ERROR', message: 'Network failure' } }, 500);
        }
        return jsonResponse({
          log: {
            id: 'l1',
            habitId: 'h1',
            date: today,
            status: 'done',
            note: '',
            updatedAt: '2026-12-28T00:00:00.000Z',
          },
        });
      }
      return jsonResponse({}, 404);
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/No active habits yet/i)).toBeInTheDocument();
    });

    // Add habit
    const input = screen.getByLabelText(/Habit name/i);
    fireEvent.change(input, { target: { value: 'Read 10 pages' } });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));

    await waitFor(() => {
      expect(screen.getByText('Read 10 pages')).toBeInTheDocument();
    });

    // Fail mark -> optimistic rollback + error toast
    failNextPut = true;
    const doneBtn = screen.getByRole('button', { name: /Mark Read 10 pages done/i });
    fireEvent.click(doneBtn);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network failure');
    });
    expect(doneBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('renders Proof dashboard with "no data yet" when eligibleDays === 0', async () => {
    window.history.pushState({}, '', '/proof');
    const today = getTodayInTimezone('Asia/Kolkata');

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/auth/me')) {
        return jsonResponse({
          user: {
            id: 'u1',
            email: 'keyur@example.com',
            name: 'Keyur',
            timezone: 'Asia/Kolkata',
            createdAt: '2026-12-28T00:00:00.000Z',
          },
        });
      }
      if (url.includes('/api/stats/overview')) {
        const stats: OverviewStats = {
          today,
          range: '30',
          activeHabitCount: 1,
          totalDoneAllTime: 0,
          currentOverallStreak: 0,
          bestOverallStreak: 0,
          completion: { eligibleDays: 0, doneDays: 0, percentage: null },
          windows: {
            '7': { eligibleDays: 0, doneDays: 0, percentage: null },
            '30': { eligibleDays: 0, doneDays: 0, percentage: null },
            '90': { eligibleDays: 0, doneDays: 0, percentage: null },
            all: { eligibleDays: 0, doneDays: 0, percentage: null },
          },
          thirtyDayDeltaPoints: null,
          heatmap: [{ date: today, doneCount: 0, activeCount: 1, intensity: 0 }],
          weeklySeries: [{ weekStart: today, eligibleDays: 0, doneDays: 0, percentage: null }],
          habits: [
            {
              habitId: 'h1',
              name: 'Meditate',
              startDate: today,
              archivedAt: null,
              currentStreak: 0,
              bestStreak: 0,
              totalDone: 0,
              completion: { eligibleDays: 0, doneDays: 0, percentage: null },
            },
          ],
        };
        return jsonResponse(stats);
      }
      return jsonResponse({}, 404);
    });

    render(<App />);
    await waitFor(
      () => {
        expect(screen.getByText(/365-Day Wall of Proof/i)).toBeInTheDocument();
      },
      { timeout: 10_000 },
    );
    expect(screen.getAllByText('no data yet').length).toBeGreaterThanOrEqual(1);
  });
});
