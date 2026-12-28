import { BarChart3, CheckSquare, Settings, WifiOff } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useOnlineStatus } from '../lib/useOnlineStatus.js';
import { ThemeToggle } from './ui/ThemeToggle.js';

const NAV_ITEMS = [
  { to: '/', label: 'Today', icon: CheckSquare, end: true },
  { to: '/proof', label: 'Proof', icon: BarChart3, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
] as const;

function BrandMark() {
  return (
    <div className="grid h-7 w-7 shrink-0 grid-cols-2 gap-0.5 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
      <span className="rounded-[2px] bg-[var(--done)]" />
      <span className="rounded-[2px] bg-[var(--done)]/60" />
      <span className="rounded-[2px] bg-[var(--accent)]" />
      <span className="rounded-[2px] bg-[var(--done)]" />
    </div>
  );
}

export function AppShell() {
  const online = useOnlineStatus();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] md:flex">
      {/* Desktop Side Navigation */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-[var(--border)] bg-[var(--surface)] p-4 md:sticky md:top-0 md:flex md:h-screen">
        <div>
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <BrandMark />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-tight text-[var(--ink)]">
                Proof
              </p>
              <p className="truncate text-[11px] text-[var(--ink-muted)]">Build the proof</p>
            </div>
          </div>

          <nav aria-label="Primary" className="mt-6 flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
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

        <div className="border-t border-[var(--border)] pt-3">
          <ThemeToggle />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-8">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur-sm md:hidden">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <span className="font-display text-base font-bold text-[var(--ink)]">Proof</span>
          </div>
          <ThemeToggle compact />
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

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm md:hidden"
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
