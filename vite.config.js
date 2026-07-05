import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3900', // 👈 Backend Express
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:3900', // 🖼️ Ruta para imágenes del chat
        changeOrigin: true,
        secure: false
      }
    }
  }
});
