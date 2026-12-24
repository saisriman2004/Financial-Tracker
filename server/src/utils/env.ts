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

export const getOpenAIConfig = () => ({
  apiKey: process.env.OPENAI_API_KEY?.trim() || '',
  model: process.env.OPENAI_MODEL?.trim() || 'gpt-5.4-mini',
});

export const isAIEnabled = () => Boolean(getOpenAIConfig().apiKey);

export const getClerkSecretKey = () => process.env.CLERK_SECRET_KEY?.trim() || '';
export const isClerkEnabled = () => Boolean(getClerkSecretKey());
