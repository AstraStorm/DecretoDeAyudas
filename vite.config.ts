import { defineConfig } from 'vite';

// base './' → rutas relativas: el build se abre desde cualquier carpeta o desde Electron (loadFile).
export default defineConfig({ base: './' });
