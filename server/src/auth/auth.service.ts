import type { DatabaseSync } from 'node:sqlite';

export interface NewUser {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
}

export async function createUser(_db: DatabaseSync, _user: NewUser): Promise<never> {
  throw new Error('not implemented');
}
