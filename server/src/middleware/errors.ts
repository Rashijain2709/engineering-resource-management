import { Request, Response, NextFunction, RequestHandler } from 'express';
import mongoose from 'mongoose';

/** Passes a rejected promise to the error handler (Express 4 does not do this itself). */
export const wrap =
  (handler: (req: any, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    handler(req, res).catch(next);
  };

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
};
