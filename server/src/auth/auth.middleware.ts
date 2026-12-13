import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from '../errors.js';
import type { Role } from './auth.service.js';

export interface SessionUser {
  id: number;
  role: Role;
}

/** Rejects requests without a valid bearer token and records who is calling. */
export function requireAuth(jwtSecret: string): RequestHandler {
  return (req, res, next) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new HttpError(401, 'Sign in to continue');
    try {
      const claims = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
      res.locals.user = { id: Number(claims.sub), role: claims.role } satisfies SessionUser;
    } catch {
      throw new HttpError(401, 'Your session has expired, sign in again');
    }
    next();
  };
}

export const requireAdmin: RequestHandler = (_req, res, next) => {
  if ((res.locals.user as SessionUser).role !== 'admin') {
    throw new HttpError(403, 'Only an administrator can do that');
  }
  next();
};
