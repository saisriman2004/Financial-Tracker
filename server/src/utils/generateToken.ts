import jwt from 'jsonwebtoken';
import { getJwtSecret } from './env';

export const generateToken = (id: string): string => {
  return jwt.sign({ id }, getJwtSecret(), {
    expiresIn: '30d',
  });
};
