import { resolve } from 'node:path'
import { configDefaults, defineConfig } from 'vitest/config'
import { name } from './package.json'

const r = (p) => resolve(__dirname, p)

export default defineConfig({
  resolve: {
    alias: {
      [name]: r('./index.js'),
    },
  },
  test: {
    // git worktrees in .claude/ contain their own copy of the tests
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
})
