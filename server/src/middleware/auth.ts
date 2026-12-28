import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface TokenUser {
  id: string;
  role: 'manager' | 'engineer';
  isDemo: boolean;
}

export interface AuthRequest extends Request {
  user?: TokenUser;
}

export const signToken = (user: TokenUser) =>
  jwt.sign(user, config.jwtSecret(), { expiresIn: '1d', algorithm: 'HS256' });

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Please log in' });
  const secret = config.jwtSecret();
  try {
    const { id, role, isDemo } = jwt.verify(token, secret, { algorithms: ['HS256'] }) as TokenUser;
    req.user = { id, role, isDemo };
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
  if (req.user.isDemo && req.method !== 'GET') {
    return res.status(403).json({ message: 'The demo account is read-only, so changes are not saved.' });
  }
  next();
};

export const requireManager = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'manager') {
    return res.status(403).json({ message: 'Only managers can do this' });
  }
  next();
};
