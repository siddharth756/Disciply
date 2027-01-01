import type { StatsRange } from '@proof/shared';

export const queryKeys = {
  me: ['auth', 'me'] as const,
  habits: ['habits'] as const,
  goals: ['goals'] as const,
  logs: (from: string, to: string) => ['logs', from, to] as const,
  statsOverview: (range: StatsRange, type?: 'habit' | 'rule') =>
    ['stats', 'overview', range, type ?? 'all'] as const,
  statsHabit: (id: string) => ['stats', 'habit', id] as const,
};
