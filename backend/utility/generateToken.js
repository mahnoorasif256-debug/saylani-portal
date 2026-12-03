import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const FALLBACK_RUNTIME_SECRET = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim()
    ? process.env.JWT_SECRET.trim()
    : FALLBACK_RUNTIME_SECRET;
}

export function generateToken(user) {
  return jwt.sign(
    {
      id: String(user._id || user.id),
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
