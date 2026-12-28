import { BarChart3, CheckSquare, Settings, WifiOff } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useOnlineStatus } from '../lib/useOnlineStatus.js';

const NAV_ITEMS = [
  { to: '/', label: 'Today', icon: CheckSquare, end: true },
  { to: '/proof', label: 'Proof', icon: BarChart3, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
] as const;

export function AppShell() {
  const online = useOnlineStatus();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] md:flex">
      {/* Desktop Side Navigation */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] p-4 md:flex">
        <div className="px-3 py-2">
          <p className="font-display text-xl font-bold tracking-tight text-[var(--ink)]">Proof</p>
          <p className="text-xs text-[var(--ink-muted)]">Personal Discipline Ledger</p>
        </div>
        <nav aria-label="Primary" className="mt-6 flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-6">
        {!online && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 border-b border-[var(--missed)] bg-[var(--missed-soft)] px-4 py-2 text-xs font-medium text-[var(--ink)]"
          >
            <WifiOff className="h-4 w-4 text-[var(--missed)]" aria-hidden="true" />
            <span>You are offline. Habit marking is disabled until connection returns.</span>
          </div>
        )}

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[var(--border)] bg-[var(--surface)] md:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs font-medium ${
                isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
