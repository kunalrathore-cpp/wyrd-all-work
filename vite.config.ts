import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import type { Connect } from 'vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Serves JSON files from the root `data/` folder safely (preventing path traversal). */
function createDataMiddleware(dataDir: string): Connect.NextHandleFunction {
  const safePrefix = dataDir.endsWith(sep) ? dataDir : `${dataDir}${sep}`;

  return (req, res, next) => {
    const cleanPath = (req.url ?? '').split('?')[0]?.replace(/^\/+/, '') ?? '';
    if (!cleanPath) {
      next();
      return;
    }

    const targetFile = resolve(dataDir, cleanPath);
    if (!targetFile.startsWith(safePrefix) || !existsSync(targetFile)) {
      next();
      return;
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(readFileSync(targetFile));
  };
}

/**
 * Keeps the assignment's root `data/` directory as the single source of truth
 * across `vite dev`, `vite preview`, and static `dist/data/` builds.
 */
function studioDataPlugin(): Plugin {
  const dataDir = resolve(import.meta.dirname, 'data');
  const dataMiddleware = createDataMiddleware(dataDir);

  return {
    name: 'studio-data-plugin',
    configureServer(server) {
      server.middlewares.use('/data', dataMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/data', dataMiddleware);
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
