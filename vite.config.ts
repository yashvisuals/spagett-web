import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // No fixed port: Vite picks the first free one and prints it.
  // The backend allows any localhost origin in dev, so any port works.
})
