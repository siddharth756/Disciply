import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    hookTimeout: 120_000,
    testTimeout: 30_000,
    env: {
      ...(process.platform === 'win32' && !process.env.MONGOMS_VERSION
        ? { MONGOMS_VERSION: '7.0.14' }
        : {}),
    },
  },
});
