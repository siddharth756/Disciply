import { BarChart3, Calendar, CheckSquare, Settings, WifiOff } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { getTodayInTimezone } from '@proof/shared';
import { api } from '../lib/api.js';
import { formatDisplayDate } from '../lib/formatDate.js';
import { queryKeys } from '../lib/queryKeys.js';
import { useOnlineStatus } from '../lib/useOnlineStatus.js';
import { ThemeToggle } from './ui/ThemeToggle.js';

const NAV_ITEMS = [
  { to: '/', label: 'Today', icon: CheckSquare, end: true },
  { to: '/proof', label: 'Proof', icon: BarChart3, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
] as const;

function BrandMark() {
  return (
    <div className="grid h-8 w-8 shrink-0 grid-cols-2 gap-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5">
      <span className="rounded-[2px] bg-[var(--done)]" />
      <span className="rounded-[2px] bg-[var(--done)]/60" />
      <span className="rounded-[2px] bg-[var(--accent)]" />
      <span className="rounded-[2px] bg-[var(--done)]" />
    </div>
  );
}

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Today';
  if (pathname.startsWith('/proof')) return 'Proof Dashboard';
  if (pathname.startsWith('/habits/')) return 'Habit Detail';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'Proof';
}

export function AppShell() {
  const online = useOnlineStatus();
  const location = useLocation();
  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => (await api.auth.me()).user,
  });

  const user = meQuery.data;
  const todayStr = getTodayInTimezone(user?.timezone ?? 'Asia/Kolkata');
  const initials = (user?.name ?? 'P')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] md:flex">
      {/* Desktop Side Navigation */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[var(--border)] bg-[var(--surface)] md:sticky md:top-0 md:flex md:h-screen">
        <div>
          <div className="flex h-16 items-center gap-3 border-b border-[var(--border)] px-5">
            <BrandMark />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-tight text-[var(--ink)]">
                Proof
              </p>
              <p className="truncate text-xs text-[var(--ink-muted)]">Discipline Ledger</p>
            </div>
          </div>

          <div className="p-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Workspace
            </p>
            <nav aria-label="Primary" className="mt-2 flex flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex min-h-[42px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: User Identity */}
        <div className="border-t border-[var(--border)] p-4">
          {user && (
            <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-subtle)]/70 p-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold text-[var(--accent-ink)]">
                {initials || 'P'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--ink)]">{user.name}</p>
                <p className="truncate text-xs text-[var(--ink-muted)]">{user.email}</p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Column with Top Navbar Header */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-10">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)]/90 px-3 backdrop-blur-md sm:px-5 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <BrandMark />
            </div>
            <div>
              <p className="font-display text-base font-bold text-[var(--ink)] sm:text-lg">
                {getPageTitle(location.pathname)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)] sm:inline-flex">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{formatDisplayDate(todayStr)}</span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {!online && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 border-b border-[var(--missed-border)] bg-[var(--missed-soft)] px-4 py-2 text-xs font-medium text-[var(--ink)]"
          >
            <WifiOff className="h-4 w-4 shrink-0 text-[var(--missed)]" aria-hidden="true" />
            <span>You are offline. Habit marking is disabled until connection returns.</span>
          </div>
        )}

        <main className="w-full flex-1 px-3 py-5 sm:px-5 lg:px-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-[var(--accent)]"
                  />
                )}
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
