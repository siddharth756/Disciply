import { useEffect, useRef, useState } from 'react';
import type { HeatmapDay } from '@proof/shared';
import { formatDisplayDate } from '../../lib/formatDate.js';

export interface HeatmapProps {
  days: HeatmapDay[];
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getIntensityClasses(day: HeatmapDay): string {
  if (day.intensity === null || day.activeCount === 0) {
    return 'border border-[var(--border)] bg-[var(--bg)]';
  }
  if (day.intensity === 0) {
    return 'border border-[var(--border)] bg-[var(--surface-subtle)]';
  }
  if (day.intensity < 0.5) {
    return 'bg-[var(--done)]/35 border border-[var(--done)]/40';
  }
  if (day.intensity < 1) {
    return 'bg-[var(--done)]/70 border border-[var(--done)]/70';
  }
  return 'bg-[var(--done)] border border-[var(--done)]';
}

function getWeekdayUtc(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  return new Date(Date.UTC(parts[0] ?? 0, (parts[1] ?? 1) - 1, parts[2] ?? 1)).getUTCDay();
}

export function Heatmap({ days }: HeatmapProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<HeatmapDay | null>(() =>
    days.length > 0 ? (days[days.length - 1] ?? null) : null,
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [days.length]);

  useEffect(() => {
    if (days.length > 0) {
      setSelected(days[days.length - 1] ?? null);
    }
  }, [days]);

  const columns: Array<Array<HeatmapDay | null>> = [];
  if (days.length > 0) {
    const firstWeekday = getWeekdayUtc(days[0]?.date ?? '2026-01-01');
    let currentCol: Array<HeatmapDay | null> = Array.from({ length: firstWeekday }, () => null);

    for (const day of days) {
      currentCol.push(day);
      if (currentCol.length === 7) {
        columns.push(currentCol);
        currentCol = [];
      }
    }
    if (currentCol.length > 0) {
      while (currentCol.length < 7) currentCol.push(null);
      columns.push(currentCol);
    }
  }

  const totalDone = days.reduce((acc, d) => acc + d.doneCount, 0);
  const activeDaysWithDone = days.filter((d) => d.doneCount > 0).length;

  return (
    <section
      aria-label="365-day discipline heatmap"
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--ink)]">
            365-Day Wall of Proof
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Click any square to inspect that day&apos;s evidence
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]" aria-hidden="true">
          <span>Less</span>
          <span className="h-3 w-3 rounded-[3px] border border-[var(--border)] bg-[var(--surface-subtle)]" />
          <span className="h-3 w-3 rounded-[3px] bg-[var(--done)]/35" />
          <span className="h-3 w-3 rounded-[3px] bg-[var(--done)]/70" />
          <span className="h-3 w-3 rounded-[3px] bg-[var(--done)]" />
          <span>More</span>
        </div>
      </div>

      <p className="sr-only">
        365-day heatmap summary: {totalDone} total completions across {activeDaysWithDone} active days.
      </p>

      {/* Fits full width on desktop without scrollbar; scrolls horizontally on mobile */}
      <div ref={scrollRef} className="mt-4 overflow-x-auto p-1">
        <div className="flex min-w-[740px] gap-2 lg:min-w-0 lg:w-full">
          <div
            className="flex shrink-0 flex-col justify-between pt-5 text-[10px] font-medium text-[var(--ink-muted)]"
            aria-hidden="true"
          >
            <span className="h-3.5 leading-[14px]" />
            <span className="h-3.5 leading-[14px]">Mon</span>
            <span className="h-3.5 leading-[14px]" />
            <span className="h-3.5 leading-[14px]">Wed</span>
            <span className="h-3.5 leading-[14px]" />
            <span className="h-3.5 leading-[14px]">Fri</span>
            <span className="h-3.5 leading-[14px]" />
          </div>

          <div className="flex flex-1 flex-col gap-1.5">
            <div className="flex gap-1 text-[10px] font-medium text-[var(--ink-muted)]">
              {columns.map((col, idx) => {
                const firstDay = col.find((c) => c !== null);
                const dayOfMonth = firstDay ? Number(firstDay.date.split('-')[2]) : 0;
                const monthIndex = firstDay ? Number(firstDay.date.split('-')[1]) - 1 : -1;
                const showLabel = firstDay && dayOfMonth <= 7;
                return (
                  <div key={idx} className="min-w-0 flex-1 text-left">
                    {showLabel ? (MONTH_NAMES[monthIndex] ?? '') : ''}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-1">
              {columns.map((col, colIdx) => (
                <div key={colIdx} className="flex min-w-0 flex-1 flex-col gap-1">
                  {col.map((cell, rowIdx) =>
                    cell ? (
                      <button
                        key={cell.date}
                        type="button"
                        onClick={() => setSelected(cell)}
                        aria-label={`${formatDisplayDate(cell.date)}: ${cell.doneCount} of ${cell.activeCount} habits done`}
                        className={`aspect-square w-full rounded-[3px] transition-transform hover:scale-110 ${getIntensityClasses(cell)} ${
                          selected?.date === cell.date
                            ? 'ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--surface)]'
                            : ''
                        }`}
                      />
                    ) : (
                      <span
                        key={`empty-${colIdx}-${rowIdx}`}
                        className="aspect-square w-full"
                        aria-hidden="true"
                      />
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2 text-xs text-[var(--ink)]">
          <span className="tabular-nums font-semibold">{formatDisplayDate(selected.date)}</span>
          <span className="tabular-nums text-[var(--ink-muted)]">
            {selected.activeCount === 0
              ? 'No active habits on this day'
              : `${selected.doneCount} of ${selected.activeCount} done (${Math.round((selected.doneCount / selected.activeCount) * 100)}%)`}
          </span>
        </div>
      )}
    </section>
  );
}
