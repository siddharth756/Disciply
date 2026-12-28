import { useState } from 'react';
import type { HeatmapDay, LogStatus } from '@proof/shared';
import {
  Button,
  Dialog,
  EmptyState,
  HabitRow,
  Heatmap,
  Input,
  MarkToggle,
  Skeleton,
  StatTile,
  Toast,
} from '../components/ui/index.js';
import { useTheme } from '../lib/theme.js';

const SAMPLE_HEATMAP: HeatmapDay[] = Array.from({ length: 90 }, (_, i) => {
  const dt = new Date(Date.UTC(2026, 9, 1 + i));
  const date = dt.toISOString().slice(0, 10);
  const doneCount = i % 4 === 0 ? 0 : i % 3 === 0 ? 1 : 2;
  return { date, doneCount, activeCount: 2, intensity: doneCount / 2 };
});

export function StyleguidePage() {
  const { mode, setMode } = useTheme();
  const [status, setStatus] = useState<LogStatus | null>('done');
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Proof Design System</h1>
          <p className="text-sm text-[var(--ink-muted)]">Personal ledger of proof</p>
        </div>
        <div className="flex gap-2">
          {(['light', 'dark', 'system'] as const).map((m) => (
            <Button
              key={m}
              variant={mode === m ? 'primary' : 'secondary'}
              onClick={() => setMode(m)}
            >
              {m}
            </Button>
          ))}
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Buttons & Inputs</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Loading</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Habit name" placeholder="e.g. Read 20 pages" />
          <Input label="With error" defaultValue="Bad" error="Habit name already exists" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">MarkToggle & HabitRow</h2>
        <MarkToggle habitName="Sample" status={status} onSelect={setStatus} />
        <HabitRow
          habitId="sample"
          name="Morning Run"
          status={status}
          note="5km easy pace"
          streak={12}
          stripDays={[
            { date: '2026-12-22', status: 'done' },
            { date: '2026-12-23', status: 'done' },
            { date: '2026-12-24', status: 'missed' },
            { date: '2026-12-25', status: 'done' },
            { date: '2026-12-26', status: 'done' },
            { date: '2026-12-27', status: null },
            { date: '2026-12-28', status },
          ]}
          onSelectStatus={setStatus}
          onOpenNote={() => setDialogOpen(true)}
        />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">StatTiles & Heatmap</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile label="Total Done" value={142} />
          <StatTile label="Current Streak" value="12d" />
          <StatTile label="Best Streak" value="28d" />
          <StatTile label="30-Day Proof" value="87%" subtext="+6 points vs prior" />
        </div>
        <Heatmap days={SAMPLE_HEATMAP} />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Feedback, Skeleton & EmptyState</h2>
        <Toast message="Habit marked done." tone="success" />
        <Toast message="Failed to save mark. Reverted." tone="error" />
        <Skeleton className="h-16 w-full" />
        <EmptyState
          title="No active habits yet"
          description="Type a habit name above and press Enter to start building proof."
          action={<Button onClick={() => setDialogOpen(true)}>Open Dialog</Button>}
        />
      </section>

      <Dialog open={dialogOpen} title="Sample Note Dialog" onClose={() => setDialogOpen(false)}>
        <p className="text-sm text-[var(--ink-muted)]">Modal dialog example.</p>
      </Dialog>
    </main>
  );
}
