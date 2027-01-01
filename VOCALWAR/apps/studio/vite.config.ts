import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const proxy = { '/api': 'http://localhost:3001', '/ws': { target: 'ws://localhost:3001', ws: true } };
export default defineConfig({ server: { proxy }, preview: { proxy }, base: './', plugins: [react()], worker: { format: 'es' }, build: { target: 'es2022' } });
