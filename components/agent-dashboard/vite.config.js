import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    host: true,
    proxy: {
      // Agent status file (static)
      '/subagents.json': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/subagents.json/, '/api/subagents.json'),
      },
      // FastAPI endpoints
      '/notebooks': 'http://localhost:8000',
      '/documents': 'http://localhost:8000',
      '/ping': 'http://localhost:8000',
      '/services': 'http://localhost:8000',
      '/workflow': 'http://localhost:8000',
      '/ingest': 'http://localhost:8000',
      '/search': 'http://localhost:8000',
      '/agent': 'http://localhost:8000',
      '/delete_file': 'http://localhost:8000',
    },
  }
})
