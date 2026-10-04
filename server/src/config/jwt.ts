import { randomBytes } from 'node:crypto';

// Development sessions expire on restart; production must use a configured secret.
const developmentSecret = randomBytes(32).toString('hex');
export const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is required in production');
  return developmentSecret;
};
