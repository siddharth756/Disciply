import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { HealthResponseSchema } from '@proof/shared';
import { createApp } from '../app.js';

describe('GET /api/health', () => {
  it('returns 200 with valid HealthResponse payload', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    const parsed = HealthResponseSchema.safeParse(res.body);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.status).toBe('ok');
      expect(parsed.data.service).toBe('proof-api');
    }
  });
});
