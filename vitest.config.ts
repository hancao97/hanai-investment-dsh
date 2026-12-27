import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  resolve: {
    alias: [{
      // DSH resolves this package to its browser plugin exports. Its Node
      // entry is now an empty Host plugin, so tests use the same Client source.
      find: /^@deepseek-ai\/dsh-client-ui-primitives$/,
      replacement: fileURLToPath(new URL('./node_modules/@deepseek-ai/dsh-client-ui-primitives/src/client/index.ts', import.meta.url)),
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
    server: {
      // The shared DSH Markdown primitive imports its KaTeX stylesheet. Keep
      // the package inside Vite's transform pipeline so jsdom tests do not ask
      // Node to load CSS as an ESM module.
      deps: { inline: ['@deepseek-ai/dsh-client-ui-primitives'] },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['packages/contracts/src/**', 'packages/domain/src/**', 'packages/host/src/**'],
    },
  },
})
