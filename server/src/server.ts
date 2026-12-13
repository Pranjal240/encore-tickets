import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { openDatabase } from './db.js';

const config = loadConfig(process.env);
const app = express();

app.use(createApp({ db: openDatabase(config.databasePath, config.databaseToken), jwtSecret: config.jwtSecret }));

// In production the built React app is served from the same origin as the API.
const client = join(import.meta.dirname, '../../client/dist');
if (existsSync(client)) {
  app.use(express.static(client));
  app.get('/{*page}', (_req, res) => res.sendFile(join(client, 'index.html')));
}

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
