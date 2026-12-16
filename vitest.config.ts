import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Separado de vite.config.ts: los tests unitarios no necesitan el plugin de SSR.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [viteReact()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    restoreMocks: true,
  },
});
