import { defineConfig } from 'vitest/config'

// Shared Vitest config. Each package's vitest.config.ts extends it with mergeConfig, and paths
// resolve against the package directory that Vitest runs in.
export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
    },
  },
})
