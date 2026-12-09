import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Base './' agar siap di-deploy ke Vercel / GitHub Pages tanpa perlu rewrite aktif
  base: './',
});
