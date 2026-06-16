import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { connectRedis } from '../config/redis.js';

const redis = connectRedis();

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'super_admin' | 'admin' | 'user';
  };
}

export async function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token is required' });
    return;
  }

  try {
    // Check Redis token blacklist (logged out tokens)
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      res.status(403).json({ error: 'Token has been revoked/logged out' });
      return;
    }

    const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_change_me_in_production';
    const decoded = jwt.verify(token, secret) as { id: string; email: string; role: 'super_admin' | 'admin' | 'user' };

    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid or expired access token' });
  }
}

export async function authenticateTokenOptional(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  try {
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return next();
    }

    const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_change_me_in_production';
    const decoded = jwt.verify(token, secret) as { id: string; email: string; role: 'super_admin' | 'admin' | 'user' };

    req.user = decoded;
    next();
  } catch (error) {
    next();
  }
}

