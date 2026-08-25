import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
        // Optional dev proxy — Axios base URL handles this, but keeping as fallback
        },
    },
});
