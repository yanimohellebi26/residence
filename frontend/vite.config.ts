import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    outDir: 'build',
  },
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
    // Faux projet : les tests ne lisent pas le .env local et n'appellent aucun serveur.
    env: {
      VITE_COMPTES_OUVERTS: '1',
      VITE_SUPABASE_PROJECT_ID: 'projet-de-test',
      VITE_SUPABASE_ANON_KEY: 'cle-de-test',
    },
  },
});
