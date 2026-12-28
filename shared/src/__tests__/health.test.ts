import { describe, expect, it } from 'vitest';
import { HealthResponseSchema } from '../index.js';

describe('HealthResponseSchema', () => {
  it('validates a valid health payload', () => {
    const parsed = HealthResponseSchema.parse({
      status: 'ok',
      service: 'proof-api',
      timestamp: '2026-12-28T00:00:00.000Z',
    });
    expect(parsed.status).toBe('ok');
  });
});
