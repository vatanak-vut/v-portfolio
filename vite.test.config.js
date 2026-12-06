import { defineConfig, mergeConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import baseConfig from './vite.config.js'

const configDir = dirname(fileURLToPath(import.meta.url))

export default mergeConfig(baseConfig, defineConfig({
  plugins: [{
    name: 'route-test-project-fixtures',
    enforce: 'pre',
    resolveId(source) {
      if (source.includes('projectsContent.js')) {
        return resolve(configDir, 'tests/fixtures/projectsContent.js')
      }
      return null
    },
  }],
}))
