import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App.js';

describe('App health check', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('displays API Connected when /api/health succeeds', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'ok',
          service: 'proof-api',
          timestamp: '2026-12-28T00:00:00.000Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/API Connected \(ok\)/i)).toBeInTheDocument();
    });
  });
});
