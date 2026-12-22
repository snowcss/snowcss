import { resolve } from 'node:path'

import type { UserConfig } from 'vite'
import { defineConfig } from 'vitest/config'

const config: UserConfig = defineConfig({
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    typecheck: {
      enabled: true,
      include: ['**/*.test-d.ts'],
    },
  },
})

export default config
