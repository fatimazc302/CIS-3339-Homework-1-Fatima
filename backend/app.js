import fs from 'node:fs';
import path from 'node:path';
import express, { Router } from 'express';
import studentsRouter from './routes/students.js';
import coursesRouter from './routes/courses.js';
import enrollmentsRouter from './routes/enrollments.js';
import statsRouter from './routes/stats.js';
import { HttpError } from './lib/httpError.js';
import { errorHandler } from './lib/errorHandler.js';

/**
 * Builds the Express app: the JSON REST API under /api and, in production,
 * the compiled Vue app from `distDir` with a history-mode fallback so that
 * refreshing a routed page (e.g. /courses) never returns 404.
 */
export function createApp({ distDir, isDatabaseReady }) {
  const app = express();
  app.disable('x-powered-by');

  // ---------- REST API ----------
  const api = Router();
  api.use(express.json({ limit: '100kb' }));

  api.get('/health', (req, res) => {
    res.json({ status: 'ok', database: isDatabaseReady() ? 'connected' : 'unavailable' });
  });

  // Every other API route needs the database.
  api.use((req, res, next) => {
    if (!isDatabaseReady()) {
      return next(
        new HttpError(503, 'The database is not available. Make sure MongoDB is running, then try again.'),
      );
    }
    next();
  });

  api.use('/students', studentsRouter);
  api.use('/courses', coursesRouter);
  api.use('/enrollments', enrollmentsRouter);
  api.use('/stats', statsRouter);

  api.use((req, res, next) => {
    next(new HttpError(404, `No API endpoint for ${req.method} ${req.originalUrl}.`));
  });
  api.use(errorHandler);

  app.use('/api', api);

  // ---------- Vue production build ----------
  const indexFile = path.join(distDir, 'index.html');

  // Hashed build assets never change, so browsers may cache them for a long time.
  app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(distDir, { index: false }));

  // History-mode fallback: any GET for a page (not a file) gets index.html and
  // Vue Router renders the right view.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (path.extname(req.path)) return next(); // a missing file should really 404

    if (!fs.existsSync(indexFile)) {
      return res
        .status(503)
        .type('text')
        .send('The frontend has not been built yet. Run "npm run build", then restart with "npm start".');
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexFile);
  });

  app.use((req, res) => {
    res.status(404).type('text').send('Not found');
  });

  return app;
}
