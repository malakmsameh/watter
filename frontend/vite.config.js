import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, '../backend', 'VITE_'),
    ...loadEnv(mode, '.', 'VITE_'),
  }
  const backend = env.VITE_BACKEND_URL || 'http://127.0.0.1:8001'

  return {
    devtools: {
      apply: 'serve',
    },
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: backend,
          changeOrigin: true,
        },
        '/broadcasting': {
          target: backend,
          changeOrigin: true,
        },
      },
    },
  }
})
