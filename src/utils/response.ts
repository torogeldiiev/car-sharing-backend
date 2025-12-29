import { Response } from 'express';

export const sendSuccess = (
  res: Response,
  data: unknown,
  message: string = 'Success',
  statusCode: number = 200
): void => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res: Response,
  message: string = 'Error',
  statusCode: number = 400
): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

