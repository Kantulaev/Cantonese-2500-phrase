import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalogFromDir } from './src/lib/lessonParser.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  // Serve real Cantonese .m4a recordings directly from /audio with range support
  const audioDir = path.join(ROOT_DIR, 'audio');
  app.use(
    '/audio',
    express.static(audioDir, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.m4a')) {
          res.setHeader('Content-Type', 'audio/mp4');
        }
        res.setHeader('Cache-Control', 'public, max-age=86400');
      },
    }),
  );

  // Live catalog endpoint parsed from workspace markdown files and verified against /audio
  app.get('/api/catalog', (_req, res) => {
    try {
      const catalog = loadCatalogFromDir(ROOT_DIR);
      res.json(catalog);
    } catch (err) {
      console.error('Failed to load Cantonese catalog:', err);
      res.status(500).json({ error: '无法读取粤语课程目录' });
    }
  });

  if (IS_PROD) {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback for client-side routes in dev
    app.use(async (req, res, next) => {
      if (req.method !== 'GET' || req.originalUrl.startsWith('/api/') || req.originalUrl.startsWith('/audio/')) {
        return next();
      }
      try {
        const indexPath = path.join(ROOT_DIR, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cantonese Audio Phrasebook server listening on http://localhost:${PORT}`);
  });
}

startServer();
