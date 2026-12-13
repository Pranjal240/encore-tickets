import { randomBytes } from 'node:crypto';

export interface Config {
  port: number;
  databasePath: string;
  databaseToken: string | undefined;
  jwtSecret: string;
}

export function loadConfig(env: Record<string, string | undefined>): Config {
  const secret = env.JWT_SECRET;
  if (env.NODE_ENV === 'production' && (!secret || secret.length < 32)) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production');
  }
  return {
    port: Number(env.PORT) || 4000,
    databasePath: env.TURSO_DATABASE_URL || env.DATABASE_PATH || 'data.db',
    databaseToken: env.TURSO_AUTH_TOKEN,
    // Without a configured secret, sessions simply end when the server restarts.
    jwtSecret: secret || randomBytes(32).toString('hex'),
  };
}
