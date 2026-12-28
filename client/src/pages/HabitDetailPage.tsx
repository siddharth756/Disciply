import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { HabitNameSchema } from '@proof/shared';
import { api, ApiRequestError } from '../lib/api.js';
import { queryKeys } from '../lib/queryKeys.js';
import { Button, Dialog, Input, Skeleton, StatTile, Toast } from '../components/ui/index.js';

export function HabitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: queryKeys.statsHabit(id ?? ''),
    queryFn: () => api.stats.habitDetail(id ?? ''),
    enabled: Boolean(id),
  });

  const [newName, setNewName] = useState('');
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: (payload: { name?: string; archived?: boolean }) =>
      api.habits.update(id ?? '', payload),
    onSuccess: () => {
      setRenameOpen(false);
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits });
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
    onError: (err) => {
      setErrorMsg(err instanceof ApiRequestError ? err.message : 'Update failed');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.habits.remove(id ?? ''),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits });
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
      navigate('/', { replace: true });
    },
    onError: (err) => {
      setErrorMsg(err instanceof ApiRequestError ? err.message : 'Delete failed');
    },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-52" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <div className="space-y-3">
        <Toast tone="error" message="Habit not found or failed to load." />
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  const data = detailQuery.data;

  function handleRenameSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = HabitNameSchema.safeParse(newName);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid habit name');
      return;
    }
    updateMutation.mutate({ name: parsed.data });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-muted)]">
            Started {data.habit.startDate}
            {data.habit.archivedAt ? ' · Archived' : ''}
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-bold text-[var(--ink)]">
            {data.habit.name}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setNewName(data.habit.name);
              setRenameOpen(true);
            }}
          >
            Rename
          </Button>
          <Button
            variant="secondary"
            loading={updateMutation.isPending}
            onClick={() => updateMutation.mutate({ archived: data.habit.archivedAt === null })}
          >
            {data.habit.archivedAt ? 'Restore' : 'Archive'}
          </Button>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </div>
      </header>

      {errorMsg && (
        <Toast tone="error" message={errorMsg} onDismiss={() => setErrorMsg(null)} />
      )}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total Done" value={data.totalDone} />
        <StatTile label="Current Streak" value={`${data.currentStreak}d`} />
        <StatTile label="Best Streak" value={`${data.bestStreak}d`} />
        <StatTile
          label="All-Time"
          value={
            data.windows.all.percentage === null ? 'no data yet' : `${data.windows.all.percentage}%`
          }
        />
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          label="7 Days"
          value={data.windows['7'].percentage === null ? 'no data yet' : `${data.windows['7'].percentage}%`}
        />
        <StatTile
          label="30 Days"
          value={data.windows['30'].percentage === null ? 'no data yet' : `${data.windows['30'].percentage}%`}
        />
        <StatTile
          label="90 Days"
          value={data.windows['90'].percentage === null ? 'no data yet' : `${data.windows['90'].percentage}%`}
        />
        <StatTile
          label="Best / Weakest"
          value={data.bestWeekday ? data.bestWeekday.label : '—'}
          subtext={
            data.weakestWeekday && data.weakestWeekday.percentage !== null
              ? `Weakest: ${data.weakestWeekday.label} (${data.weakestWeekday.percentage}%)`
              : undefined
          }
        />
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-display text-base font-bold text-[var(--ink)]">Recent Logs</h2>
        {data.logs.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--ink-muted)]">No logs recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
            {data.logs.slice(0, 60).map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <span className="tabular-nums font-medium text-[var(--ink)]">{log.date}</span>
                  {log.note && (
                    <p className="truncate text-xs text-[var(--ink-muted)]">{log.note}</p>
                  )}
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                    log.status === 'done'
                      ? 'bg-[var(--done-soft)] text-[var(--done)]'
                      : 'bg-[var(--missed-soft)] text-[var(--missed)]'
                  }`}
                >
                  {log.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={renameOpen} title="Rename Habit" onClose={() => setRenameOpen(false)}>
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <Input
            label="Habit name"
            maxLength={60}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={updateMutation.isPending}>
              Save
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={deleteOpen} title="Delete Habit" onClose={() => setDeleteOpen(false)}>
        <p className="text-sm text-[var(--ink-muted)]">
          This permanently deletes <strong>{data.habit.name}</strong> and all of its history.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
          >
            Delete permanently
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
