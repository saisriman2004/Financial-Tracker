import { Request, Response, NextFunction } from 'express';
import { publicErrorMessage } from '../utils/httpError';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // Express leaves statusCode at 200 when a handler throws; treat that as a server error.
  let statusCode = res.statusCode && res.statusCode >= 400 ? res.statusCode : 500;
  if (typeof err?.status === 'number' && err.status >= 400) statusCode = err.status;
  if (err?.code === 'LIMIT_FILE_SIZE') statusCode = 413;
  if (err?.name === 'MulterError' && statusCode === 500) statusCode = 400;

  if (statusCode >= 500) console.error(`[api] ${req.method} ${req.originalUrl}`, err);

  res.status(statusCode);

  res.json({
    message: statusCode >= 500 ? publicErrorMessage(err) : err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
