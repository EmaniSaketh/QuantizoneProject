import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor':    ['react', 'react-dom'],
          'reactflow-vendor':['reactflow'],
          'chart-vendor':    ['recharts'],
          'router-vendor':   ['react-router-dom'],
          'query-vendor':    ['@tanstack/react-query'],
        },
      },
    },
  },
});
