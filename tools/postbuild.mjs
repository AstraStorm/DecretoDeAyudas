// Tras `vite build`: dist/dev.html → dist/index.html, y el juego compilado se copia
// a la raíz del repositorio (index.html + assets/) para que GitHub Pages lo sirva desde main.
import { cpSync, existsSync, renameSync, rmSync } from 'node:fs';

renameSync('dist/dev.html', 'dist/index.html');
if (existsSync('assets')) rmSync('assets', { recursive: true });
cpSync('dist/assets', 'assets', { recursive: true });
cpSync('dist/index.html', 'index.html');
console.log('postbuild: dist/index.html y copia en la raíz (index.html + assets/)');
