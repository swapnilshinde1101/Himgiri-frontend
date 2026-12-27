import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: false,
  },
  server: {
    port: 5173,
    proxy: {
      // Allows local dev with VITE_API_URL=/api to mirror production's same-origin
      // reverse proxy so HttpOnly SameSite=Lax refresh cookies work in all browsers.
      '/api': {
        target: process.env.VITE_DEV_PROXY_TARGET || 'https://localhost:62313',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-query': ['@tanstack/react-query', 'axios', 'zustand'],
          'vendor-ui': ['@headlessui/react', 'lucide-react', 'react-hot-toast'],
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
        },
      },
    },
  },
});
