import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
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
import { formatShortDate } from '../lib/formatDate.js';
import { queryKeys } from '../lib/queryKeys.js';
import { Button, EmptyState, Heatmap, Skeleton, StatTile, Toast } from '../components/ui/index.js';

const RANGES: Array<{ value: StatsRange; label: string }> = [
  { value: '7', label: '7d' },
  { value: '30', label: '30d' },
  { value: '90', label: '90d' },
  { value: 'all', label: 'All' },
];

export function ProofPage({ type = 'habit' }: { type?: 'habit' | 'rule' }) {
  const [range, setRange] = useState<StatsRange>('all');
  const navigate = useNavigate();

  const statsQuery = useQuery({
    queryKey: queryKeys.statsOverview(range, type),
    queryFn: () => api.stats.overview(range, type),
  });

  if (statsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-44 w-full" />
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
        title={type === 'rule' ? 'No active rules yet' : 'No active habits yet'}
        description={
          type === 'rule'
            ? 'Add your first rule on the Today screen to start collecting proof.'
            : 'Add your first habit on the Today screen to start collecting proof.'
        }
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
    week: formatShortDate(w.weekStart),
    pct: w.percentage ?? 0,
    doneDays: w.doneDays,
    eligibleDays: w.eligibleDays,
  }));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Evidence &amp; Consistency
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            {type === 'rule' ? 'Rules Proof' : 'Habits Proof'}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {data.windows['30'].eligibleDays > 0
              ? `You completed ${data.windows['30'].doneDays} of ${data.windows['30'].eligibleDays} eligible check-ins in the last 30 days.`
              : 'Mark your first day to start measuring consistency.'}
          </p>
        </div>

        <div
          className="grid w-full grid-cols-4 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1 sm:inline-flex sm:w-auto"
          role="group"
          aria-label="Time window"
        >
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRange(r.value)}
              className={`min-h-[36px] rounded-lg px-3.5 text-xs font-medium transition-colors ${
                range === r.value
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </header>

      {/* Summary Numbers */}
      <section aria-label="Key proof metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Total Days Done"
          value={data.totalDoneAllTime}
          subtext="Permanent proof"
          tone="done"
        />
        <StatTile label="Current Streak" value={`${data.currentOverallStreak}d`} />
        <StatTile label="Best Streak" value={`${data.bestOverallStreak}d`} />
        <StatTile
          label="Completion"
          value={completionText}
          subtext={deltaText}
          tone={data.completion.percentage !== null ? 'accent' : 'default'}
        />
      </section>

      {/* Hero 365-Day Heatmap (Full Width) */}
      <Heatmap days={data.heatmap} today={data.today} />

      {/* Bottom 12-Column Split: Weekly Trend + Habit Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Weekly completion trend"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)] lg:col-span-7"
        >
          <div>
            <h2 className="font-display text-base font-bold text-[var(--ink)]">
              Weekly Consistency
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">Last 12 weeks completion rate</p>
          </div>
          <p className="sr-only">
            Weekly completion percentages:{' '}
            {weeklyChartData.map((w) => `${w.week}: ${w.pct}%`).join(', ')}
          </p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                  width={38}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(128, 128, 128, 0.08)' }}
                  formatter={(value: unknown) => [`${String(value)}%`, 'Completion']}
                  contentStyle={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    borderRadius: '0.75rem',
                    color: 'var(--ink)',
                    boxShadow: 'var(--shadow-md)',
                  }}
                />
                <Bar dataKey="pct" fill="var(--done)" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section
          aria-label="Per-habit breakdown"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)] lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--ink)]">
                Habit Breakdown
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">Select any habit for full history</p>
            </div>
          </div>

          <div className="mt-3 divide-y divide-[var(--border)]">
            {data.habits.map((h) => {
              const pct = h.completion.percentage;
              return (
                <button
                  key={h.habitId}
                  type="button"
                  onClick={() => navigate(`/habits/${h.habitId}`)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[var(--surface-subtle)]/60 sm:rounded-lg sm:px-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[var(--ink)]">{h.name}</p>
                    <div className="mt-1.5 h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--done)]"
                        style={{ width: `${pct ?? 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="tabular-nums flex shrink-0 items-center gap-3 text-xs text-[var(--ink-muted)]">
                    <span>{h.totalDone} done</span>
                    <span>{h.currentStreak}d</span>
                    <span className="min-w-[44px] text-right font-semibold text-[var(--ink)]">
                      {pct === null ? 'no data yet' : `${pct}%`}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
