import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  /**
   * Dev server config
   * Port 5173 (default Vite) untuk frontend React.
   * Proxy /api ke Laravel backend (port 8000) agar tidak ada CORS issue di dev.
   */
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://backend-production-0045.up.railway.app',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
