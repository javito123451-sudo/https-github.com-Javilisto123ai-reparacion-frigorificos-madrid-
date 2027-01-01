import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({
  base: './', plugins: [react(), viteSingleFile()],
  build: { target: 'es2022', outDir: 'dist-standalone', emptyOutDir: true, rollupOptions: { input: 'index.standalone.html' } },
});
