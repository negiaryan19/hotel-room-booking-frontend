import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: mode === 'combined' ? { 'import.meta.env.VITE_API_URL': JSON.stringify('/api') } : {}
}));
