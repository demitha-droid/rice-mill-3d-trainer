import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base ensures offline bundles work inside Android Capacitor WebView
export default defineConfig({
  base: './',
  plugins: [react()],
});
