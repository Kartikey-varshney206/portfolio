import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./client/', import.meta.url));
const port = Number(process.env.PORT || 3000);
export default defineConfig({
  root, plugins: [react()],
  build: { outDir: '../dist/public', emptyOutDir: true },
  server: {
    port, strictPort: true,
    allowedHosts: ['.manus.computer', '.manuspre.computer', '.manus-asia.computer', '.manuscomputer.ai', '.manusvm.computer'],
    fs: { strict: true, deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.*', '**/.manus-logs/**'] },
  },
  preview: { port, strictPort: true },
});
