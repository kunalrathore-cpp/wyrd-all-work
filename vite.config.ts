import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Keeps the assignment's root `data/` folder as the single source of truth
 * in dev, preview, and static production builds (dist/data/).
 */
function studioDataPlugin(): Plugin {
  const dataDir = resolve(import.meta.dirname, 'data');

  return {
    name: 'studio-data-plugin',
    configureServer(server) {
      server.middlewares.use('/data', (req, res, next) => {
        const cleanPath = (req.url ?? '').split('?')[0]?.replace(/^\/+/, '') ?? '';
        const targetFile = resolve(dataDir, cleanPath);
        if (!cleanPath || !targetFile.startsWith(dataDir) || !existsSync(targetFile)) {
          next();
          return;
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(readFileSync(targetFile));
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use('/data', (req, res, next) => {
        const cleanPath = (req.url ?? '').split('?')[0]?.replace(/^\/+/, '') ?? '';
        const targetFile = resolve(dataDir, cleanPath);
        if (!cleanPath || !targetFile.startsWith(dataDir) || !existsSync(targetFile)) {
          next();
          return;
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(readFileSync(targetFile));
      });
    },
    closeBundle() {
      const outDataDir = resolve(import.meta.dirname, 'dist', 'data');
      if (!existsSync(dataDir)) return;
      mkdirSync(outDataDir, { recursive: true });
      for (const entry of readdirSync(dataDir)) {
        if (entry.endsWith('.json')) {
          copyFileSync(resolve(dataDir, entry), resolve(outDataDir, entry));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), studioDataPlugin()],
});
