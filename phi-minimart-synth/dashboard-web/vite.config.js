import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  // Base './' agar siap di-deploy ke Vercel / GitHub Pages tanpa perlu rewrite aktif
  base: './'
});
