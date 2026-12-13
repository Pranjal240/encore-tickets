import request from 'supertest';
import { createApp } from '../src/app.js';
import { createUser } from '../src/auth/auth.service.js';
import { openDatabase } from '../src/db.js';

export const JWT_SECRET = 'test-secret-that-is-long-enough-for-hs256';
export const NOW = new Date('2027-01-15T12:00:00.000Z');

/** A fresh app over a private database, with a clock the test can move. */
export function buildTestApp() {
  const db = openDatabase(':memory:');
  const clock = { current: NOW };
  const app = createApp({ db, jwtSecret: JWT_SECRET, now: () => clock.current });
  return { app, db, clock, api: request(app) };
}

export type TestContext = ReturnType<typeof buildTestApp>;

let sequence = 0;

/** Creates an account with the given role and returns its Authorization header value. */
export async function signIn(ctx: TestContext, role: 'user' | 'admin' = 'user') {
  const email = `${role}${++sequence}@example.test`;
  const password = 'correct-horse-battery';
  await createUser(ctx.db, { name: `Test ${role}`, email, password, role });
  const res = await ctx.api.post('/api/auth/login').send({ email, password });
  return `Bearer ${res.body.token}`;
}
