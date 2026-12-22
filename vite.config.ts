import { defineConfig } from 'vite';
export default defineConfig({
  server: { port: 5173, proxy: { '/api': 'http://localhost:4123', '/media': 'http://localhost:4123', '/ws': { target: 'ws://localhost:4123', ws: true } } },
  build: { target: 'es2022', chunkSizeWarningLimit: 1500, rollupOptions: { output: { manualChunks: (id) => id.includes('node_modules/three') ? 'three' : undefined } } },
});
