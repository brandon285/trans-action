import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // === DIAGNOSTIC: Disable HMR overlay and reloads in DEV ===
  server: {
    hmr: {
      overlay: false,
      protocol: 'ws',
    },
    watch: {
      usePolling: false,
    },
  },
})
