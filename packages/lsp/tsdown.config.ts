import type { UserConfig } from 'tsdown'
import { defineConfig } from 'tsdown'

import pkg from './package.json' with { type: 'json' }

const config: UserConfig = defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  deps: {
    neverBundle: ['jiti'],
    alwaysBundle: ['@snowcss/internal', '@snowcss/internal/shared'],
    onlyBundle: false,
  },
  minify: true,
  define: {
    __VERSION__: JSON.stringify(pkg.version),
  },
  inputOptions: {
    resolve: {
      alias: {
        'css-tree': 'css-tree/dist/csstree.esm',
      },
    },
  },
})

export default config
