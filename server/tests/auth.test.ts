import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestApp, type TestContext } from './helpers.js';

const newUser = { name: 'Asha', email: 'asha@example.test', password: 'super-secret-1' };

let ctx: TestContext;
beforeEach(() => {
  ctx = buildTestApp();
});

describe('POST /api/auth/register', () => {
  it('creates a regular user and returns a token without exposing the password', async () => {
    const res = await ctx.api.post('/api/auth/register').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      name: 'Asha',
      email: 'asha@example.test',
      role: 'user',
    });
  });

  it('never lets the caller choose the admin role', async () => {
    const res = await ctx.api.post('/api/auth/register').send({ ...newUser, role: 'admin' });

    expect(res.body.user.role).toBe('user');
  });

  it('stores a hash rather than the password', async () => {
    await ctx.api.post('/api/auth/register').send(newUser);

    const row = ctx.db.prepare('SELECT password_hash FROM users').get() as { password_hash: string };
    expect(row.password_hash).not.toContain(newUser.password);
  });

  it('rejects an email that is already registered, ignoring case', async () => {
    await ctx.api.post('/api/auth/register').send(newUser);

    const res = await ctx.api
      .post('/api/auth/register')
      .send({ ...newUser, email: 'ASHA@example.test' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it.each([
    ['name', { name: '  ' }],
    ['email', { email: 'not-an-email' }],
    ['password', { password: 'short' }],
  ])('rejects an invalid %s and names the field', async (field, override) => {
    const res = await ctx.api.post('/api/auth/register').send({ ...newUser, ...override });

    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty(field);
  });

  it('answers malformed JSON with a clear 400', async () => {
    const res = await ctx.api
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/valid JSON/i);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await ctx.api.post('/api/auth/register').send(newUser);
  });

  it('returns a token for the right password', async () => {
    const res = await ctx.api
      .post('/api/auth/login')
      .send({ email: newUser.email, password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(newUser.email);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrongPassword = await ctx.api
      .post('/api/auth/login')
      .send({ email: newUser.email, password: 'not-the-password' });
    const unknownEmail = await ctx.api
      .post('/api/auth/login')
      .send({ email: 'nobody@example.test', password: newUser.password });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });
});
