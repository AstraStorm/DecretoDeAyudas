import { defineConfig } from 'vite';

// base './' → rutas relativas: el build se abre desde cualquier carpeta o desde GitHub Pages.
// La página de desarrollo es dev.html; tools/postbuild.mjs la deja como index.html
// en dist/ y copia el juego compilado a la raíz del repositorio (lo que sirve Pages).
export default defineConfig({
  base: './',
  server: { open: '/dev.html' },
  build: { rollupOptions: { input: 'dev.html' } },
});
