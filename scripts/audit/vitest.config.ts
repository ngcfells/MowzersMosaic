import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['scripts/audit/*.run.ts'],
    testTimeout: 3_600_000,
    hookTimeout: 60_000,
    environment: 'node',
    fileParallelism: false,
  },
});
