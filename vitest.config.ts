import { createRequire } from 'node:module'
import { defineConfig } from 'vitest/config'

const require = createRequire(import.meta.url)

export default defineConfig({
  resolve: {
    // DSH serves the browser primitive through its ModuleLoader. Vitest
    // renders the same source through Vite without booting that loader.
    alias: [{
      find: /^@deepseek-ai\/dsh-client-ui-primitives$/,
      replacement: require.resolve('@deepseek-ai/dsh-client-ui-primitives/src/client/markdown/MarkdownText.tsx'),
    }],
  },
  test: {
    environment: 'node',
    include: [
      'packages/**/tests/**/*.spec.ts',
      'packages/**/tests/**/*.spec.tsx',
      'scripts/**/*.spec.ts',
      'tests/**/*.spec.ts',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['packages/contracts/src/**', 'packages/domain/src/**', 'packages/host/src/**'],
    },
  },
})
