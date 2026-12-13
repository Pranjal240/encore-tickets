// Vercel function: the same Express app, served under /api. Built from server/dist.
import { createApp } from '../server/dist/app.js';
import { loadConfig } from '../server/dist/config.js';
import { openDatabase } from '../server/dist/db.js';

const config = loadConfig(process.env);

export default createApp({
  db: openDatabase(config.databasePath, config.databaseToken),
  jwtSecret: config.jwtSecret,
});
