import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';
import { seed } from '../src/seed.js';
import { buildTestApp, NOW } from './helpers.js';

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
    expect(events.body).toHaveLength(8);
  });

  it('refuses a weak admin password', async () => {
    const ctx = buildTestApp();

    await expect(seed(ctx.db, { ...admin, password: 'short' }, NOW)).rejects.toThrow();
  });
});
