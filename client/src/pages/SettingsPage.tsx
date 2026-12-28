import { useState, type FormEvent } from 'react';
import {
  ArchiveRestore,
  Download,
  Image as ImageIcon,
  LogOut,
  Monitor,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { UpdateSettingsSchema } from '@proof/shared';
import { api, ApiRequestError } from '../lib/api.js';
import { renderProofCardPng } from '../lib/proofCardCanvas.js';
import { queryKeys } from '../lib/queryKeys.js';
import { useTheme, type ThemeMode } from '../lib/theme.js';
import { useOnlineStatus } from '../lib/useOnlineStatus.js';
import { Button, Dialog, Input, Skeleton, Toast } from '../components/ui/index.js';

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

export function SettingsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const { mode, setMode } = useTheme();

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => (await api.auth.me()).user,
  });

  const habitsQuery = useQuery({
    queryKey: queryKeys.habits,
    queryFn: async () => (await api.habits.list()).habits,
  });

  const statsQuery = useQuery({
    queryKey: queryKeys.statsOverview('30'),
    queryFn: () => api.stats.overview('30'),
  });

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [tzInput, setTzInput] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(
    null,
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState('');

  const saveMutation = useMutation({
    mutationFn: (payload: { name?: string; timezone?: string }) => api.auth.updateSettings(payload),
    onSuccess: ({ user }) => {
      queryClient.setQueryData(queryKeys.me, user);
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
      setFeedback({ tone: 'success', message: 'Settings saved.' });
    },
    onError: (err) => {
      setFeedback({
        tone: 'error',
        message: err instanceof ApiRequestError ? err.message : 'Failed to save settings.',
      });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (habitId: string) => api.habits.update(habitId, { archived: false }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits });
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
      setFeedback({ tone: 'success', message: 'Habit restored to Today.' });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => api.auth.logout(),
    onSuccess: () => {
      queryClient.clear();
      navigate('/login', { replace: true });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: (email: string) => api.auth.deleteAccount({ confirmEmail: email }),
    onSuccess: () => {
      queryClient.clear();
      navigate('/login', { replace: true });
    },
    onError: (err) => {
      setFeedback({
        tone: 'error',
        message: err instanceof ApiRequestError ? err.message : 'Could not delete account.',
      });
    },
  });

  if (meQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const user = meQuery.data;
  if (!user) {
    return <Toast tone="error" message="Could not load account settings." />;
  }

  const currentName = nameInput ?? user.name;
  const currentTz = tzInput ?? user.timezone;
  const archivedHabits = (habitsQuery.data ?? []).filter((h) => h.archivedAt !== null);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!online) return;
    const parsed = UpdateSettingsSchema.safeParse({
      name: currentName,
      timezone: currentTz,
    });
    if (!parsed.success) {
      setFeedback({
        tone: 'error',
        message: parsed.error.issues[0]?.message ?? 'Invalid settings',
      });
      return;
    }
    saveMutation.mutate(parsed.data);
  }

  function handleDownloadProofCard() {
    if (!statsQuery.data) return;
    const dataUrl = renderProofCardPng(statsQuery.data);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `proof-card-${statsQuery.data.today}.png`;
    link.click();
  }

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Preferences &amp; Data
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold text-[var(--ink)] sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{user.email}</p>
      </header>

      {feedback && (
        <Toast
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]"
          >
            <h2 className="font-display text-base font-bold text-[var(--ink)]">
              Profile &amp; Timezone
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Name"
                value={currentName}
                maxLength={60}
                disabled={!online}
                onChange={(e) => setNameInput(e.target.value)}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="tz-select"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  Timezone
                </label>
                <select
                  id="tz-select"
                  value={currentTz}
                  disabled={!online}
                  onChange={(e) => setTzInput(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] shadow-[var(--shadow-xs)]"
                >
                  {!COMMON_TIMEZONES.includes(currentTz) && (
                    <option value={currentTz}>{currentTz}</option>
                  )}
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Button type="submit" disabled={!online} loading={saveMutation.isPending}>
              Save settings
            </Button>
          </form>

          <section className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--ink)]">Export Proof</h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Download your complete ledger as CSV or a shareable monthly Proof Card image.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/export.csv"
                download="proof-export.csv"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export CSV</span>
              </a>
              <Button
                variant="secondary"
                disabled={!statsQuery.data}
                onClick={handleDownloadProofCard}
              >
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                <span>Download Proof Card PNG</span>
              </Button>
            </div>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
            <Button
              variant="secondary"
              loading={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Log out</span>
            </Button>
            <Button variant="danger" onClick={() => setDeleteDialogOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete account</span>
            </Button>
          </section>
        </div>

        {/* Right Column (5 cols) */}
        <div className="space-y-6 lg:col-span-5">
          <section className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
            <h2 className="font-display text-base font-bold text-[var(--ink)]">Appearance</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Choose Light, Dark, or follow your operating system preference.
            </p>
            <div className="flex flex-wrap gap-2">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <Button
                  key={value}
                  variant={mode === value ? 'primary' : 'secondary'}
                  onClick={() => setMode(value)}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </Button>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]">
            <h2 className="font-display text-base font-bold text-[var(--ink)]">
              Archived Habits
            </h2>
            {archivedHabits.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)]">No archived habits.</p>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {archivedHabits.map((h) => (
                  <li key={h.id} className="flex items-center justify-between gap-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/habits/${h.id}`)}
                      className="text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      {h.name}
                    </button>
                    <Button
                      variant="secondary"
                      disabled={!online}
                      onClick={() => restoreMutation.mutate(h.id)}
                    >
                      <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                      <span>Restore</span>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <Dialog
        open={deleteDialogOpen}
        title="Delete Account"
        onClose={() => setDeleteDialogOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            deleteAccountMutation.mutate(confirmEmail);
          }}
          className="space-y-4"
        >
          <p className="text-sm text-[var(--ink-muted)]">
            Type your email <strong>{user.email}</strong> to permanently delete your account,
            habits, and logs.
          </p>
          <Input
            label="Confirm email"
            type="email"
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={deleteAccountMutation.isPending}>
              Delete permanently
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
