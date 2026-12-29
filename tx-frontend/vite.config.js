import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  css: {
    postcss: {},
  },
  server: {
    port: 5173,
    host: true,
    // Django in development. Production can set VITE_API_BASE_URL instead.
    proxy: {
      '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
    },
    watch: {
      ignored: ['**/*.zip'],
    },
  },
})
