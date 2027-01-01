import {
  ApiErrorSchema,
  type DeleteAccountInput,
  type GoalCreateInput,
  type GoalDto,
  type GoalUpdateInput,
  type HabitCreateInput,
  type HabitDetailStats,
  type HabitDto,
  type HabitUpdateInput,
  type LogDto,
  type LoginInput,
  type LogUpsertInput,
  type OverviewStats,
  type RegisterInput,
  type StatsRange,
  type UpdateSettingsInput,
  type UserPublic,
} from '@proof/shared';

export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers,
  });

  if (res.status === 401 && !path.startsWith('/api/auth/login') && !path.startsWith('/api/auth/register')) {
    unauthorizedHandler?.();
  }

  if (!res.ok) {
    let code = `HTTP_${res.status}`;
    let message = `Request failed (${res.status})`;
    let details: unknown;
    try {
      const raw: unknown = await res.json();
      const parsed = ApiErrorSchema.safeParse(raw);
      if (parsed.success) {
        code = parsed.data.error.code;
        message = parsed.data.error.message;
        details = parsed.data.error.details;
      }
    } catch {
      // Non-JSON error body
    }
    throw new ApiRequestError(res.status, code, message, details);
  }

  return (await res.json()) as T;
}

export const api = {
  auth: {
    me: () => requestJson<{ user: UserPublic }>('/api/auth/me'),
    register: (body: RegisterInput) =>
      requestJson<{ user: UserPublic }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    login: (body: LoginInput) =>
      requestJson<{ user: UserPublic }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    logout: () =>
      requestJson<{ ok: boolean }>('/api/auth/logout', {
        method: 'POST',
      }),
    updateSettings: (body: UpdateSettingsInput) =>
      requestJson<{ user: UserPublic }>('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    deleteAccount: (body: DeleteAccountInput) =>
      requestJson<{ ok: boolean }>('/api/auth/me', {
        method: 'DELETE',
        body: JSON.stringify(body),
      }),
  },
  habits: {
    list: () => requestJson<{ habits: HabitDto[] }>('/api/habits'),
    create: (body: HabitCreateInput) =>
      requestJson<{ habit: HabitDto }>('/api/habits', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    update: (id: string, body: HabitUpdateInput) =>
      requestJson<{ habit: HabitDto }>(`/api/habits/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    remove: (id: string) =>
      requestJson<{ ok: boolean }>(`/api/habits/${id}?confirm=true`, {
        method: 'DELETE',
      }),
  },
  goals: {
    list: () => requestJson<{ goals: GoalDto[] }>('/api/goals'),
    create: (body: GoalCreateInput) =>
      requestJson<{ goal: GoalDto }>('/api/goals', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    update: (id: string, body: GoalUpdateInput) =>
      requestJson<{ goal: GoalDto }>(`/api/goals/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    remove: (id: string) =>
      requestJson<void>(`/api/goals/${id}`, {
        method: 'DELETE',
      }),
  },
  logs: {
    query: (from: string, to: string) =>
      requestJson<{ logs: LogDto[] }>(
        `/api/logs?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      ),
    upsert: (habitId: string, date: string, body: LogUpsertInput) =>
      requestJson<{ log: LogDto }>(`/api/habits/${habitId}/logs/${date}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    remove: (habitId: string, date: string) =>
      requestJson<{ ok: boolean }>(`/api/habits/${habitId}/logs/${date}`, {
        method: 'DELETE',
      }),
  },
  stats: {
    overview: (range: StatsRange, type?: 'habit' | 'rule') =>
      requestJson<OverviewStats>(
        `/api/stats/overview?range=${encodeURIComponent(range)}${type ? `&type=${encodeURIComponent(type)}` : ''}`,
      ),
    habitDetail: (id: string) =>
      requestJson<HabitDetailStats>(`/api/stats/habits/${encodeURIComponent(id)}`),
  },
};
