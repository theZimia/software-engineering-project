import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // While developing, the browser talks only to Vite (http://localhost:5173).
    // Vite forwards these URLs to the Express backend, so we need no CORS tricks
    // and the React code can simply call "/api/foods".
    // If the backend runs on another port, change the address below.
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000', // photos uploaded by the admin
      '/food-images': 'http://localhost:5000', // demo food photos
    },
  },
})
