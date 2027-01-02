import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, Flame, Plus } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  addDays,
  getTodayInTimezone,
  HabitCreateSchema,
  type HabitDto,
  type LogDto,
  type LogStatus,
  type UserPublic,
} from '@proof/shared';
import { api, ApiRequestError } from '../lib/api.js';
import { formatDisplayDate } from '../lib/formatDate.js';
import { queryKeys } from '../lib/queryKeys.js';
import { useOnlineStatus } from '../lib/useOnlineStatus.js';
import {
  Button,
  Dialog,
  EmptyState,
  HabitRow,
  Input,
  Skeleton,
  Toast,
} from '../components/ui/index.js';

function getMondayOfWeek(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  const day = new Date(Date.UTC(parts[0] ?? 0, (parts[1] ?? 1) - 1, parts[2] ?? 1)).getUTCDay();
  const offsetToMonday = day === 0 ? -6 : 1 - day;
  return addDays(dateStr, offsetToMonday);
}

export function TodayPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const online = useOnlineStatus();

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => (await api.auth.me()).user,
  });

  const timezone = meQuery.data?.timezone ?? 'Asia/Kolkata';

  const [today, setToday] = useState<string>(() => getTodayInTimezone(timezone));
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayInTimezone(timezone));

  useEffect(() => {
    const current = getTodayInTimezone(timezone);
    setToday(current);
    setSelectedDate((prev) => {
      const minEditable = addDays(current, -2);
      if (prev > current || prev < minEditable) return current;
      return prev;
    });

    const interval = window.setInterval(() => {
      const nextToday = getTodayInTimezone(timezone);
      setToday((prevToday) => {
        if (nextToday !== prevToday) {
          setSelectedDate(nextToday);
          void queryClient.invalidateQueries({ queryKey: ['logs'] });
          void queryClient.invalidateQueries({ queryKey: ['stats'] });
          return nextToday;
        }
        return prevToday;
      });
    }, 30_000);

    return () => window.clearInterval(interval);
  }, [timezone, queryClient]);

  const editableDates = useMemo(
    () => [
      { date: today, label: 'Today' },
      { date: addDays(today, -1), label: 'Yesterday' },
    ],
    [today],
  );

  const weekStart = getMondayOfWeek(selectedDate);

  const habitsQuery = useQuery({
    queryKey: queryKeys.habits,
    queryFn: async () => (await api.habits.list()).habits,
  });

  const logsCacheKey = queryKeys.logs(addDays(today, -14), today);

  const logsQuery = useQuery({
    queryKey: logsCacheKey,
    queryFn: async () => (await api.logs.query(addDays(today, -14), today)).logs,
  });

  const overviewQuery = useQuery({
    queryKey: queryKeys.statsOverview('30'),
    queryFn: () => api.stats.overview('30'),
  });

  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitDesc, setNewHabitDesc] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState<string>('');
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(
    null,
  );
  const [noteDialog, setNoteDialog] = useState<{
    habitId: string;
    habitName: string;
    status: LogStatus | null;
    note: string;
  } | null>(null);

  const createHabitMutation = useMutation({
    mutationFn: (payload: {
      name: string;
      description?: string;
      type: 'habit' | 'rule';
      goalId?: string | null;
    }) => api.habits.create(payload),
    onSuccess: ({ habit }) => {
      queryClient.setQueryData<HabitDto[]>(queryKeys.habits, (prev = []) => [...prev, habit]);
      setNewHabitName('');
      setNewHabitDesc('');
      setFeedback(null);
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
    onError: (err) => {
      setFeedback({
        tone: 'error',
        message: err instanceof ApiRequestError ? err.message : 'Failed to add habit',
      });
    },
  });

  const markMutation = useMutation({
    mutationFn: async (vars: {
      habitId: string;
      date: string;
      status: LogStatus | null;
      note?: string;
    }) => {
      if (vars.status === null) {
        await api.logs.remove(vars.habitId, vars.date);
        return null;
      }
      const { log } = await api.logs.upsert(vars.habitId, vars.date, {
        status: vars.status,
        note: vars.note ?? '',
      });
      return log;
    },
    onMutate: async (vars) => {
      setFeedback(null);
      await queryClient.cancelQueries({ queryKey: logsCacheKey });
      const previous = queryClient.getQueryData<LogDto[]>(logsCacheKey) ?? [];

      queryClient.setQueryData<LogDto[]>(logsCacheKey, (old = []) => {
        const filtered = old.filter(
          (l) => !(l.habitId === vars.habitId && l.date === vars.date),
        );
        if (vars.status === null) return filtered;
        return [
          ...filtered,
          {
            id: `optimistic-${vars.habitId}-${vars.date}`,
            habitId: vars.habitId,
            date: vars.date,
            status: vars.status,
            note: vars.note ?? '',
            updatedAt: new Date().toISOString(),
          },
        ];
      });

      return { previous };
    },
    onError: (err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(logsCacheKey, context.previous);
      }
      setFeedback({
        tone: 'error',
        message:
          err instanceof ApiRequestError
            ? err.message
            : 'Could not save mark. Reverted to previous state.',
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: logsCacheKey });
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });

  const updateHabitMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { name?: string; description?: string; goalId?: string | null };
    }) => api.habits.update(id, payload),
    onSuccess: ({ habit }) => {
      queryClient.setQueryData<HabitDto[]>(queryKeys.habits, (prev = []) =>
        prev.map((h) => (h.id === habit.id ? habit : h)),
      );
      setEditingHabitId(null);
      setNewHabitName('');
      setNewHabitDesc('');
      setSelectedGoalId('');
      setFeedback(null);
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
    onError: (err) => {
      setFeedback({
        tone: 'error',
        message: err instanceof ApiRequestError ? err.message : 'Failed to update habit',
      });
    },
  });

  const goalsQuery = useQuery({
    queryKey: queryKeys.goals,
    queryFn: async () => (await api.goals.list()).goals,
  });

  function handleAddHabit(e: FormEvent) {
    e.preventDefault();
    if (!online || createHabitMutation.isPending) return;
    const parsed = HabitCreateSchema.safeParse({ name: newHabitName });
    if (!parsed.success) {
      setInputError(parsed.error.issues[0]?.message ?? 'Invalid name');
      return;
    }
    setInputError(null);
    if (editingHabitId) {
      updateHabitMutation.mutate({
        id: editingHabitId,
        payload: {
          name: parsed.data.name,
          description: newHabitDesc.trim(),
          goalId: selectedGoalId || null,
        },
      });
    } else {
      createHabitMutation.mutate({
        name: parsed.data.name,
        description: newHabitDesc.trim(),
        type: 'habit',
        goalId: selectedGoalId || null,
      });
    }
  }

  useEffect(() => {
    const editId = searchParams.get('editHabit');
    if (editId && habitsQuery.data) {
      const target = habitsQuery.data.find((h) => h.id === editId);
      if (target) {
        setEditingHabitId(target.id);
        setNewHabitName(target.name);
        setNewHabitDesc(target.description ?? '');
        setSelectedGoalId(target.goalId ?? '');
        setInputError(null);
      }
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, habitsQuery.data]);

  const activeHabits = useMemo(
    () => (habitsQuery.data ?? []).filter((h) => h.archivedAt === null),
    [habitsQuery.data],
  );

  const visibleHabits = useMemo(
    () => activeHabits.filter((h) => h.type !== 'rule' && h.startDate <= selectedDate),
    [activeHabits, selectedDate],
  );

  const logLookup = useMemo(() => {
    const map = new Map<string, LogDto>();
    for (const log of logsQuery.data ?? []) {
      map.set(`${log.habitId}:${log.date}`, log);
    }
    return map;
  }, [logsQuery.data]);

  const streakLookup = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of overviewQuery.data?.habits ?? []) {
      map.set(row.habitId, row.currentStreak);
    }
    return map;
  }, [overviewQuery.data]);

  const doneCountForDay = visibleHabits.filter(
    (h) => logLookup.get(`${h.id}:${selectedDate}`)?.status === 'done',
  ).length;
  const totalForDay = visibleHabits.length;
  const progressPct = totalForDay === 0 ? 0 : Math.round((doneCountForDay / totalForDay) * 100);
  const user: UserPublic | undefined = meQuery.data;

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (progressPct / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      {/* Header & Editing Window */}
      <header className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {user ? user.name : 'Daily Check-in'} · {formatDisplayDate(selectedDate)}
            </span>
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              {selectedDate === today ? 'Today' : formatDisplayDate(selectedDate)}
            </h1>
            <div className="flex items-center gap-2 sm:hidden">
              <span className="text-xs font-medium text-[var(--ink-muted)]">Date :</span>
              <input
                type="date"
                aria-label="Pick any date to edit"
                max={today}
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                className="min-h-[36px] w-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)]"
              />
            </div>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <div
            className="grid w-full grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1 sm:inline-grid sm:w-auto"
            role="group"
            aria-label="Editing window"
          >
            {editableDates.map((d) => (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelectedDate(d.date)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors ${
                  selectedDate === d.date
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <input
              type="date"
              aria-label="Pick any date to edit"
              max={today}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className="min-h-[38px] w-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
            />
          </div>
        </div>
      </header>

      {/* Main 12-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Habits grouped by Vision Goal (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          {feedback && (
            <Toast
              message={feedback.message}
              tone={feedback.tone}
              onDismiss={() => setFeedback(null)}
            />
          )}

          <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[var(--ink)]">Daily Habits</h2>
              <span className="text-xs text-[var(--ink-muted)]">
                {visibleHabits.filter((h) => h.type !== 'rule').length} active
              </span>
            </div>

            <form onSubmit={handleAddHabit} className="space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <div className="flex-1">
                  <Input
                    aria-label="Habit name"
                    placeholder="Add a habit (e.g. Read 20 pages)"
                    value={newHabitName}
                    maxLength={60}
                    error={inputError ?? undefined}
                    disabled={!online || createHabitMutation.isPending}
                    onChange={(e) => {
                      setNewHabitName(e.target.value);
                      if (inputError) setInputError(null);
                    }}
                  />
                </div>
                <div className="hidden gap-2 sm:flex">
                  {editingHabitId && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setEditingHabitId(null);
                        setNewHabitName('');
                        setNewHabitDesc('');
                        setSelectedGoalId('');
                        setInputError(null);
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="submit"
                    disabled={!online}
                    loading={createHabitMutation.isPending || updateHabitMutation.isPending}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{editingHabitId ? 'Update Habit' : 'Add Habit'}</span>
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input
                  aria-label="Habit description"
                  placeholder="Description (optional)"
                  value={newHabitDesc}
                  maxLength={200}
                  disabled={!online || createHabitMutation.isPending}
                  onChange={(e) => setNewHabitDesc(e.target.value)}
                />
                <select
                  aria-label="Assign to Vision Goal"
                  value={selectedGoalId}
                  onChange={(e) => setSelectedGoalId(e.target.value)}
                  disabled={!online || createHabitMutation.isPending}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
                >
                  <option value="">General (No Vision Goal)</option>
                  {(goalsQuery.data ?? []).map((g) => (
                    <option key={g.id} value={g.id}>
                      Goal: {g.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 sm:hidden">
                {editingHabitId && (
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => {
                      setEditingHabitId(null);
                      setNewHabitName('');
                      setNewHabitDesc('');
                      setSelectedGoalId('');
                      setInputError(null);
                    }}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  className="w-full flex-1"
                  disabled={!online}
                  loading={createHabitMutation.isPending || updateHabitMutation.isPending}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{editingHabitId ? 'Update Habit' : 'Add Habit'}</span>
                </Button>
              </div>
            </form>

            {habitsQuery.isLoading || logsQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : visibleHabits.filter((h) => h.type !== 'rule').length === 0 ? (
              <EmptyState
                title="No habits yet"
                description="Add a daily habit above and optionally link it to a Vision Goal."
              />
            ) : (
              (() => {
                const habitList = visibleHabits.filter((h) => h.type !== 'rule');
                const goals = goalsQuery.data ?? [];
                const groups: Array<{ id: string; title: string; items: HabitDto[] }> = [];

                for (const g of goals) {
                  const items = habitList.filter((h) => h.goalId === g.id);
                  if (items.length > 0) {
                    groups.push({ id: g.id, title: g.title, items });
                  }
                }
                const unlinked = habitList.filter(
                  (h) => !h.goalId || !goals.some((g) => g.id === h.goalId),
                );
                if (unlinked.length > 0) {
                  groups.push({ id: 'general', title: 'General Habits', items: unlinked });
                }

                return (
                  <div className="space-y-5">
                    {groups.map((grp) => (
                      <div key={grp.id} className="space-y-2.5">
                        <h3 className="inline-flex items-center rounded-md border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                          {grp.title} ({grp.items.length})
                        </h3>
                        <div className="space-y-3">
                          {grp.items.map((habit, idx) => {
                            const currentLog = logLookup.get(`${habit.id}:${selectedDate}`);
                            const stripDays = Array.from({ length: 7 }, (_, i) => {
                              const d = addDays(weekStart, i);
                              return {
                                date: d,
                                status: logLookup.get(`${habit.id}:${d}`)?.status ?? null,
                                isCurrent: d === selectedDate,
                              };
                            });

                            return (
                              <HabitRow
                                key={habit.id}
                                habitId={habit.id}
                                serialNumber={idx + 1}
                                name={habit.name}
                                description={habit.description}
                                itemType="habit"
                                status={currentLog?.status ?? null}
                                note={currentLog?.note}
                                streak={streakLookup.get(habit.id) ?? 0}
                                stripDays={stripDays}
                                disabled={!online}
                                onSelectStatus={(next) =>
                                  markMutation.mutate({
                                    habitId: habit.id,
                                    date: selectedDate,
                                    status: next,
                                    note: currentLog?.note ?? '',
                                  })
                                }
                                onOpenNote={() =>
                                  setNoteDialog({
                                    habitId: habit.id,
                                    habitName: habit.name,
                                    status: currentLog?.status ?? null,
                                    note: currentLog?.note ?? '',
                                  })
                                }
                                onOpenDetail={() => navigate(`/habits/${habit.id}`)}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()
            )}
          </section>
        </div>

        {/* Right: Daily Discipline Summary & Proof Snapshot (4 cols) */}
        <aside className="space-y-4 lg:col-span-4">
          <section
            aria-label="Daily progress summary"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Daily Discipline Score
            </p>

            <div className="mt-4 flex items-center gap-5">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--surface-subtle)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--done)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-300 ease-out"
                  />
                </svg>
                <span className="font-display tabular-nums absolute text-xl font-bold text-[var(--ink)]">
                  {progressPct}%
                </span>
              </div>

              <div>
                <p className="tabular-nums text-base font-semibold text-[var(--ink)]">
                  {doneCountForDay} of {totalForDay} done{' '}
                  {selectedDate === today ? 'today' : `on ${formatDisplayDate(selectedDate)}`}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  {totalForDay === 0
                    ? 'Add your first habit to begin.'
                    : doneCountForDay === totalForDay
                      ? 'All habits completed for this day.'
                      : `${totalForDay - doneCountForDay} remaining to complete today.`}
                </p>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--done)] transition-all duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>

          {overviewQuery.data && (
            <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Momentum Snapshot
                </p>
                <Flame className="h-4 w-4 text-[var(--done)]" aria-hidden="true" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-[var(--surface-subtle)] p-3">
                  <p className="text-[11px] text-[var(--ink-muted)]">Current Streak</p>
                  <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-[var(--ink)]">
                    {overviewQuery.data.currentOverallStreak}d
                  </p>
                </div>
                <div className="rounded-lg bg-[var(--surface-subtle)] p-3">
                  <p className="text-[11px] text-[var(--ink-muted)]">Total Done</p>
                  <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-[var(--done)]">
                    {overviewQuery.data.totalDoneAllTime}
                  </p>
                </div>
              </div>

              <Button
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => navigate('/proof')}
              >
                <span>Open Proof Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </section>
          )}
        </aside>
      </div>

      <Dialog
        open={noteDialog !== null}
        title={noteDialog ? `Note — ${noteDialog.habitName}` : 'Note'}
        onClose={() => setNoteDialog(null)}
      >
        {noteDialog && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!noteDialog.status) return;
              markMutation.mutate({
                habitId: noteDialog.habitId,
                date: selectedDate,
                status: noteDialog.status,
                note: noteDialog.note,
              });
              setNoteDialog(null);
            }}
            className="space-y-4"
          >
            <Input
              label="Optional note (max 200 chars)"
              maxLength={200}
              value={noteDialog.note}
              onChange={(e) =>
                setNoteDialog((prev) => (prev ? { ...prev, note: e.target.value } : null))
              }
              placeholder="How did it go?"
            />
            {!noteDialog.status && (
              <p className="text-xs text-[var(--missed)]">
                Please mark Done/Missed (or Followed/Break) first before saving a note.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setNoteDialog(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!noteDialog.status}>
                Save note
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
