import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { staticRouteShells } from './scripts/static-route-shells.js'

export default defineConfig({
  plugins: [react(), staticRouteShells()],
  server: {
    port: 3000,
  },
})
