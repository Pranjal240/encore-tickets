import jwt from 'jsonwebtoken';
import { type Database, first } from '../db.js';
import { HttpError } from '../errors.js';
import { hashPassword, verifyPassword } from './password.js';

export type Role = 'user' | 'admin';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface NewUser {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export async function createUser(db: Database, user: NewUser): Promise<PublicUser> {
  const passwordHash = await hashPassword(user.password);
  // The UNIQUE constraint decides, so two simultaneous registrations cannot both win.
  const row = first<PublicUser>(
    db,
    `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)
       ON CONFLICT (email) DO NOTHING RETURNING id, name, email, role`,
    user.name,
    user.email,
    passwordHash,
    user.role,
  );
  if (!row) throw new HttpError(409, 'That email is already registered');
  return { ...row };
}

export function createAuthService(db: Database, jwtSecret: string) {
  // Compared against when the email is unknown, so both failures take the same time.
  const decoyHash = hashPassword('no-such-user');

  const issueToken = (user: PublicUser) =>
    jwt.sign({ role: user.role }, jwtSecret, {
      subject: String(user.id),
      expiresIn: '1d',
      algorithm: 'HS256',
    });

  return {
    async register(input: Omit<NewUser, 'role'>) {
      const user = await createUser(db, { ...input, role: 'user' });
      return { token: issueToken(user), user };
    },

    async login({ email, password }: { email: string; password: string }) {
      const row = first<PublicUser & { password_hash: string }>(
        db,
        'SELECT id, name, email, role, password_hash FROM users WHERE email = ?',
        email,
      );
      const matches = await verifyPassword(password, row?.password_hash ?? (await decoyHash));
      if (!row || !matches) throw new HttpError(401, 'Incorrect email or password');

      const user: PublicUser = { id: row.id, name: row.name, email: row.email, role: row.role };
      return { token: issueToken(user), user };
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
