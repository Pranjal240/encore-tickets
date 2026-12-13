import express from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { authRoutes } from './auth/auth.routes.js';
import { createAuthService } from './auth/auth.service.js';
import { errorHandler } from './errors.js';

export interface AppOptions {
  db: DatabaseSync;
  jwtSecret: string;
  /** Injected so tests can control which events are in the past. */
  now?: () => Date;
}

/** Composition root: wires the database, services and routes together. */
export function createApp({ db, jwtSecret }: AppOptions) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/auth', authRoutes(createAuthService(db, jwtSecret)));

  app.use(errorHandler);
  return app;
}
