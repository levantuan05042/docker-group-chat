import { defineConfig } from 'vite';

const backendPort = process.env.PORT || 10000;

export default defineConfig({
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: `http://localhost:${backendPort}`
      },
      '/socket.io': {
        target: `http://localhost:${backendPort}`,
        ws: true
      }
    }
  },
  build: {
    outDir: 'dist'
  }
});
