import config from '../config/env';

export const logger = {
  info: (message: string, ...args: unknown[]): void => {
    if (config.nodeEnv === 'development') {
      console.log(`[INFO] ${message}`, ...args);
    }
  },
  error: (message: string, ...args: unknown[]): void => {
    console.error(`[ERROR] ${message}`, ...args);
  },
  warn: (message: string, ...args: unknown[]): void => {
    console.warn(`[WARN] ${message}`, ...args);
  },
};

