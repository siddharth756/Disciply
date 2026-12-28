import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { LoginSchema, RegisterSchema } from '@proof/shared';
import { api, ApiRequestError } from '../lib/api.js';
import { queryKeys } from '../lib/queryKeys.js';
import { useOnlineStatus } from '../lib/useOnlineStatus.js';
import { Button, Input, Toast } from '../components/ui/index.js';

function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const online = useOnlineStatus();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!online) {
      setErrorMsg('You appear to be offline. Check your connection and try again.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const parsed = LoginSchema.safeParse({ email, password });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid login input');
          return;
        }
        const { user } = await api.auth.login(parsed.data);
        queryClient.setQueryData(queryKeys.me, user);
        navigate('/', { replace: true });
      } else {
        const parsed = RegisterSchema.safeParse({
          email,
          password,
          name,
          timezone: detectTimezone(),
        });
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid registration input');
          return;
        }
        const { user } = await api.auth.register(parsed.data);
        queryClient.setQueryData(queryKeys.me, user);
        navigate('/', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Unable to reach the server. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-[var(--bg)] px-4 py-8">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-muted)]">
          Proof
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold text-[var(--ink)]">
          {mode === 'login' ? 'Sign in to your ledger' : 'Create your ledger'}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Honest daily tracking. Under 30 seconds a day.
        </p>

        {errorMsg && (
          <div className="mt-4">
            <Toast message={errorMsg} tone="error" onDismiss={() => setErrorMsg(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4" noValidate>
          {mode === 'register' && (
            <Input
              label="Name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder={mode === 'register' ? 'At least 8 characters' : 'Password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" loading={submitting} className="mt-1 w-full">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        <div className="mt-5 border-t border-[var(--border)] pt-4 text-center text-sm text-[var(--ink-muted)]">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className="min-h-[44px] font-medium text-[var(--accent)] hover:underline"
            >
              Need an account? Register once
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className="min-h-[44px] font-medium text-[var(--accent)] hover:underline"
            >
              Already have an account? Sign in
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
