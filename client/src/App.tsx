import { useEffect, useState } from 'react';
import { HealthResponseSchema, type HealthResponse } from '@proof/shared';

type HealthState =
  | { status: 'loading' }
  | { status: 'ok'; data: HealthResponse }
  | { status: 'error'; message: string };

export function App() {
  const [health, setHealth] = useState<HealthState>({ status: 'loading' });

  useEffect(() => {
    let active = true;

    async function checkHealth() {
      try {
        const response = await fetch('/api/health');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const json: unknown = await response.json();
        const parsed = HealthResponseSchema.safeParse(json);
        if (!parsed.success) {
          throw new Error('Invalid health payload');
        }
        if (active) {
          setHealth({ status: 'ok', data: parsed.data });
        }
      } catch (err) {
        if (active) {
          setHealth({
            status: 'error',
            message: err instanceof Error ? err.message : 'Unable to reach API',
          });
        }
      }
    }

    void checkHealth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">Proof</p>
        <h1 className="mt-1 text-2xl font-semibold text-stone-900">System Health</h1>

        <div className="mt-4 rounded-xl border border-stone-100 bg-stone-50 p-4 text-sm">
          {health.status === 'loading' && (
            <p className="text-stone-600">Checking API connection...</p>
          )}
          {health.status === 'ok' && (
            <div className="space-y-1">
              <p className="font-medium text-emerald-700">API Connected ({health.data.status})</p>
              <p className="text-stone-600">Service: {health.data.service}</p>
              <p className="text-xs text-stone-500">Timestamp: {health.data.timestamp}</p>
            </div>
          )}
          {health.status === 'error' && (
            <p className="font-medium text-red-700">API Error: {health.message}</p>
          )}
        </div>
      </section>
    </main>
  );
}
