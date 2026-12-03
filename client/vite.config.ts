/**
 * Vite Configuration
 *
 * Configures Vite as the frontend development server and production build tool.
 * The React plugin enables Vite to process React components and JSX.
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
});
