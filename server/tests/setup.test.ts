import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDatabase } from '../src/db.js';
import { seed } from '../src/seed.js';
import { buildTestApp, JWT_SECRET, NOW } from './helpers.js';

describe('loadConfig', () => {
  it('refuses to start in production without a strong JWT secret', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
    expect(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
  });

  it('invents a different secret each run in development rather than using a known one', () => {
    expect(loadConfig({}).jwtSecret).not.toBe(loadConfig({}).jwtSecret);
  });

  it('reads the port and database path', () => {
    expect(loadConfig({ PORT: '5050', DATABASE_PATH: 'x.db' })).toMatchObject({
      port: 5050,
      databasePath: 'x.db',
    });
  });

  it('uses the hosted database when one is configured', () => {
    const env = { DATABASE_PATH: 'x.db', TURSO_DATABASE_URL: 'libsql://demo.example.test', TURSO_AUTH_TOKEN: 'token' };

    expect(loadConfig(env)).toMatchObject({ databasePath: env.TURSO_DATABASE_URL, databaseToken: 'token' });
  });
});

describe('seed', () => {
  const admin = { email: 'boss@example.test', password: 'a-long-password' };

  it('creates an admin who can sign in, plus upcoming sample events, only once', async () => {
    const ctx = buildTestApp();

    await seed(ctx.db, admin, NOW);
    await seed(ctx.db, admin, NOW);

    const login = await ctx.api.post('/api/auth/login').send(admin);
    expect(login.body.user.role).toBe('admin');
    const events = await ctx.api
      .get('/api/events')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(events.body).toHaveLength(36);
  });

  it('creates the demo user the sign-in page offers', async () => {
    const ctx = buildTestApp();

    await seed(ctx.db, admin, NOW);

    const login = await ctx.api.post('/api/auth/login').send({ email: 'asha@example.test', password: 'demo1234' });
    expect(login.body.user.role).toBe('user');
  });

  it('refuses a weak admin password', async () => {
    const ctx = buildTestApp();

    await expect(seed(ctx.db, { ...admin, password: 'short' }, NOW)).rejects.toThrow();
  });
});

describe('accounts', () => {
  it('can still sign in after the server restarts', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'encore-'));
    const start = () => {
      const db = openDatabase(join(dir, 'data.db'));
      return { db, api: request(createApp({ db, jwtSecret: JWT_SECRET })) };
    };
    const account = { name: 'Ravi', email: 'ravi@example.test', password: 'super-secret-1' };

    const before = start();
    await before.api.post('/api/auth/register').send(account).expect(201);
    before.db.close();
    const after = start();
    await after.api.post('/api/auth/login').send(account).expect(200);
    after.db.close();

    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // Windows can keep the file locked for a moment; it is in the temp folder either way.
    }
  });
});
