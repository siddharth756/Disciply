import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StatsRange } from '@proof/shared';
import { api } from '../lib/api.js';
import { queryKeys } from '../lib/queryKeys.js';
import { Button, EmptyState, Heatmap, Skeleton, StatTile, Toast } from '../components/ui/index.js';

const RANGES: Array<{ value: StatsRange; label: string }> = [
  { value: '7', label: '7d' },
  { value: '30', label: '30d' },
  { value: '90', label: '90d' },
  { value: 'all', label: 'All' },
];

export function ProofPage() {
  const [range, setRange] = useState<StatsRange>('30');
  const navigate = useNavigate();

  const statsQuery = useQuery({
    queryKey: queryKeys.statsOverview(range),
    queryFn: () => api.stats.overview(range),
  });

  if (statsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-44 w-full" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (statsQuery.isError || !statsQuery.data) {
    return (
      <div className="space-y-3">
        <Toast tone="error" message="Failed to load Proof dashboard." />
        <Button onClick={() => void statsQuery.refetch()}>Retry</Button>
      </div>
    );
  }

  const data = statsQuery.data;

  if (data.activeHabitCount === 0) {
    return (
      <EmptyState
        title="No active habits yet"
        description="Add your first habit on the Today screen to start collecting proof."
        action={<Button onClick={() => navigate('/')}>Go to Today</Button>}
      />
    );
  }

  const completionText =
    data.completion.percentage === null ? 'no data yet' : `${data.completion.percentage}%`;

  const deltaText =
    data.thirtyDayDeltaPoints !== null
      ? `${data.thirtyDayDeltaPoints >= 0 ? '+' : ''}${data.thirtyDayDeltaPoints} points vs prior 30d`
      : undefined;

  const weeklyChartData = data.weeklySeries.map((w) => ({
    week: w.weekStart.slice(5),
    pct: w.percentage ?? 0,
    doneDays: w.doneDays,
    eligibleDays: w.eligibleDays,
  }));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--ink)]">Proof</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            {data.windows['30'].eligibleDays > 0
              ? `You completed ${data.windows['30'].doneDays} of ${data.windows['30'].eligibleDays} eligible check-ins in the last 30 days.`
              : 'Mark your first day to start measuring consistency.'}
          </p>
        </div>

        <div className="flex gap-1.5" role="group" aria-label="Time window">
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRange(r.value)}
              className={`min-h-[40px] rounded-lg border px-3 text-xs font-medium ${
                range === r.value
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </header>

      {/* Hero 365-Day Heatmap */}
      <Heatmap days={data.heatmap} />

      {/* Summary Numbers */}
      <section aria-label="Key proof metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total Days Done" value={data.totalDoneAllTime} subtext="Permanent proof" />
        <StatTile label="Current Streak" value={`${data.currentOverallStreak}d`} />
        <StatTile label="Best Streak" value={`${data.bestOverallStreak}d`} />
        <StatTile label="Completion" value={completionText} subtext={deltaText} />
      </section>

      {/* Weekly Trend Chart */}
      <section
        aria-label="Weekly completion trend"
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <h2 className="font-display text-base font-bold text-[var(--ink)]">
          Weekly Consistency (Last 12 Weeks)
        </h2>
        <p className="sr-only">
          Weekly completion percentages:{' '}
          {weeklyChartData.map((w) => `${w.week}: ${w.pct}%`).join(', ')}
        </p>
        <div className="mt-3 h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} unit="%" />
              <Tooltip
                formatter={(value: unknown) => [`${String(value)}%`, 'Completion']}
                contentStyle={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  borderRadius: '0.75rem',
                }}
              />
              <Bar dataKey="pct" fill="var(--done)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Per-habit Comparison */}
      <section
        aria-label="Per-habit breakdown"
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <h2 className="font-display text-base font-bold text-[var(--ink)]">Habits</h2>
        <div className="mt-3 divide-y divide-[var(--border)]">
          {data.habits.map((h) => (
            <div
              key={h.habitId}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <button
                type="button"
                onClick={() => navigate(`/habits/${h.habitId}`)}
                className="min-h-[40px] text-left font-medium text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {h.name}
              </button>
              <div className="tabular-nums flex items-center gap-4 text-xs text-[var(--ink-muted)]">
                <span>{h.totalDone} done</span>
                <span>{h.currentStreak}d streak</span>
                <span className="font-semibold text-[var(--ink)]">
                  {h.completion.percentage === null ? 'no data yet' : `${h.completion.percentage}%`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
