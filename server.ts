import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './backend/src/config/db.ts';
import { env } from './backend/src/config/env.ts';
import { seedDatabaseIfEmpty } from './backend/src/config/seed.ts';
import { createBackendApp } from './backend/src/app.ts';

async function bootstrap() {
  const { mode } = await connectDatabase();
  const seedResult = await seedDatabaseIfEmpty(false);
  console.log(`[DB] Connected to MongoDB (${mode}) | Initial seed: ${seedResult.seeded}`);

  const app = createBackendApp();

  if (env.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) {
          next();
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const port = env.port || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[Server] Nike Ops Studio running on http://0.0.0.0:${port}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
