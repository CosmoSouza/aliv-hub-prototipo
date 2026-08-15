import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROTOTYPE_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

/**
 * Dev-only: espelha o protótipo HTML (pasta pai deste app) sob /prototype,
 * para o redirect pós-login em AuthPage ter algo real pra abrir localmente.
 * Em produção isso não existe — PROTOTYPE_URL deve apontar para onde o
 * protótipo estiver hospedado de verdade.
 */
function servePrototype() {
  return {
    name: 'serve-prototype',
    configureServer(server) {
      server.middlewares.use('/prototype', (req, res, next) => {
        const urlPath = req.url.split('?')[0];
        const filePath = path.join(PROTOTYPE_ROOT, urlPath === '/' ? 'index.html' : urlPath);
        if (!filePath.startsWith(PROTOTYPE_ROOT) || !existsSync(filePath) || !statSync(filePath).isFile()) {
          return next();
        }
        res.setHeader('Content-Type', MIME_TYPES[path.extname(filePath)] || 'application/octet-stream');
        createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), servePrototype()],
  server: { port: 5179 },
});
