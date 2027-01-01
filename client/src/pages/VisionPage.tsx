import { useState, type FormEvent } from 'react';
import { CheckCircle2, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { GoalCreateSchema, type GoalDto, type HabitDto } from '@proof/shared';
import { api, ApiRequestError } from '../lib/api.js';
import { formatDisplayDate } from '../lib/formatDate.js';
import { queryKeys } from '../lib/queryKeys.js';
import { useOnlineStatus } from '../lib/useOnlineStatus.js';
import { Button, Dialog, EmptyState, Input, Skeleton, Toast } from '../components/ui/index.js';

export function VisionPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const online = useOnlineStatus();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(
    null,
  );

  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [deleteGoalTarget, setDeleteGoalTarget] = useState<GoalDto | null>(null);

  const goalsQuery = useQuery({
    queryKey: queryKeys.goals,
    queryFn: async () => (await api.goals.list()).goals,
  });

  const habitsQuery = useQuery({
    queryKey: queryKeys.habits,
    queryFn: async () => (await api.habits.list()).habits,
  });

  const createMutation = useMutation({
    mutationFn: (payload: { title: string; description: string; targetDate: string }) =>
      api.goals.create(payload),
    onSuccess: ({ goal }) => {
      queryClient.setQueryData<GoalDto[]>(queryKeys.goals, (prev = []) => [...prev, goal]);
      setTitle('');
      setDescription('');
      setTargetDate('');
      setFeedback(null);
    },
    onError: (err) => {
      setFeedback({
        tone: 'error',
        message: err instanceof ApiRequestError ? err.message : 'Failed to create goal',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { title?: string; description?: string; targetDate?: string; status?: 'active' | 'achieved' };
    }) => api.goals.update(id, payload),
    onSuccess: ({ goal }) => {
      queryClient.setQueryData<GoalDto[]>(queryKeys.goals, (prev = []) =>
        prev.map((g) => (g.id === goal.id ? goal : g)),
      );
      setEditingGoalId(null);
      setTitle('');
      setDescription('');
      setTargetDate('');
    },
    onError: (err) => {
      setFeedback({
        tone: 'error',
        message: err instanceof ApiRequestError ? err.message : 'Failed to update goal',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.goals.remove(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<GoalDto[]>(queryKeys.goals, (prev = []) =>
        prev.filter((g) => g.id !== id),
      );
      queryClient.setQueryData<HabitDto[]>(queryKeys.habits, (prev = []) =>
        prev.map((h) => (h.goalId === id ? { ...h, goalId: null } : h)),
      );
      setDeleteGoalTarget(null);
    },
    onError: (err) => {
      setFeedback({
        tone: 'error',
        message: err instanceof ApiRequestError ? err.message : 'Failed to delete goal',
      });
    },
  });

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!online || createMutation.isPending) return;
    const parsed = GoalCreateSchema.safeParse({ title, description, targetDate });
    if (!parsed.success) {
      setTitleError(parsed.error.issues[0]?.message ?? 'Goal title is required');
      return;
    }
    setTitleError(null);
    if (editingGoalId) {
      updateMutation.mutate({
        id: editingGoalId,
        payload: {
          title: parsed.data.title,
          description: parsed.data.description ?? '',
          targetDate: parsed.data.targetDate ?? '',
        },
      });
    } else {
      createMutation.mutate({
        title: parsed.data.title,
        description: parsed.data.description ?? '',
        targetDate: parsed.data.targetDate ?? '',
      });
    }
  }

  const goals = goalsQuery.data ?? [];
  const activeHabits = (habitsQuery.data ?? []).filter((h) => h.archivedAt === null && h.type !== 'rule');

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Long-Term Direction
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Vision & Goals
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Define your big goals (e.g. Increase Weight & Gym Body, Mental Health) and link your daily habits to them.
        </p>
      </header>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
        <h2 className="font-display mb-3 text-base font-semibold text-[var(--ink)]">
          {editingGoalId ? 'Edit Vision Goal' : 'Add Vision Goal'}
        </h2>
        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex-1">
              <Input
                aria-label="Goal title"
                placeholder="Goal title (e.g. Increase Weight & Gym Body)"
                value={title}
                maxLength={300}
                error={titleError ?? undefined}
                disabled={!online || createMutation.isPending}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError(null);
                }}
              />
            </div>
            <div className="hidden sm:block">
              <input
                type="date"
                aria-label="Target date (optional)"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="min-h-[42px] w-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <div className="flex-1">
              <Input
                aria-label="Goal description"
                placeholder="Why this matters / target details (optional)"
                value={description}
                maxLength={300}
                disabled={!online || createMutation.isPending}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 sm:hidden">
              <span className="text-xs font-medium text-[var(--ink-muted)]">Target Date :</span>
              <input
                type="date"
                aria-label="Target date (optional)"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="min-h-[42px] w-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div className="flex gap-2">
              {editingGoalId && (
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1 sm:flex-initial"
                  onClick={() => {
                    setEditingGoalId(null);
                    setTitle('');
                    setDescription('');
                    setTargetDate('');
                    setTitleError(null);
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                className="w-full flex-1 sm:w-auto sm:flex-initial"
                disabled={!online}
                loading={createMutation.isPending || updateMutation.isPending}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editingGoalId ? 'Update Goal' : 'Add Goal'}</span>
              </Button>
            </div>
          </div>
        </form>
      </section>

      {feedback && (
        <Toast
          message={feedback.message}
          tone={feedback.tone}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {goalsQuery.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          title="No vision goals yet"
          description="Add your first goal above, then assign your daily habits to it on the Today page."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {goals.map((goal) => {
            const linkedHabits = activeHabits.filter((h) => h.goalId === goal.id);
            const isAchieved = goal.status === 'achieved';

            return (
              <article
                key={goal.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 shadow-[var(--shadow-xs)] ${
                  isAchieved
                    ? 'border-[var(--done-border)] bg-[var(--done-soft)]'
                    : 'border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Target className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <h3 className="font-display text-lg font-bold capitalize text-[var(--ink)] break-words">
                        {goal.title}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${
                        isAchieved
                          ? 'bg-[var(--done)] text-[var(--done-ink)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {isAchieved ? 'Achieved' : 'Active'}
                    </span>
                  </div>

                  {goal.description && (
                    <p className="text-sm text-[var(--ink-muted)] break-words">{goal.description}</p>
                  )}

                  {goal.targetDate && (
                    <span className="inline-flex items-center rounded-md border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
                      Target: {formatDisplayDate(goal.targetDate)}
                    </span>
                  )}

                  <div className="pt-2">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Linked Habits ({linkedHabits.length})
                    </p>
                    {linkedHabits.length === 0 ? (
                      <p className="text-xs text-[var(--ink-muted)]">
                        No habits linked yet — assign habits to this goal on Today.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {linkedHabits.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => navigate(`/habits/${h.id}`)}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium capitalize text-[var(--ink)] hover:border-[var(--accent)]"
                          >
                            {h.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] pt-3">
                  <Button
                    variant="secondary"
                    onClick={() =>
                      updateMutation.mutate({
                        id: goal.id,
                        payload: { status: isAchieved ? 'active' : 'achieved' },
                      })
                    }
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{isAchieved ? 'Reopen' : 'Mark Achieved'}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEditingGoalId(goal.id);
                      setTitle(goal.title);
                      setDescription(goal.description);
                      setTargetDate(goal.targetDate);
                      setTitleError(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button variant="danger" onClick={() => setDeleteGoalTarget(goal)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete</span>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog
        open={deleteGoalTarget !== null}
        title="Delete Vision Goal"
        onClose={() => setDeleteGoalTarget(null)}
      >
        {deleteGoalTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--ink-muted)]">
              Delete <strong>{deleteGoalTarget.title}</strong>? Linked habits will remain as general habits.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteGoalTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteGoalTarget.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
