export const isProduction = process.env.NODE_ENV === 'production';

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (isProduction && !secret) {
    throw new Error('JWT_SECRET is required in production');
  }
  return secret || 'fallback_secret';
};

export const getAllowedOrigins = () => {
  const raw = process.env.CLIENT_URL || process.env.ALLOWED_ORIGINS || '';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};
