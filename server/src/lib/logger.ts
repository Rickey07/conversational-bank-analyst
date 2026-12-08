/**
 * @file Structured logger.
 */

type LogLevel = 'info' | 'warn' | 'error';

/** Minimal structured (JSON-line) logger; swap for pino in production. */
const write = (level: LogLevel, message: string, context: Record<string, unknown> = {}) => {
  if (process.env.NODE_ENV === 'test') return;
  const line = JSON.stringify({ level, time: new Date().toISOString(), message, ...context });
  (level === 'error' ? console.error : console.log)(line);
};

export const logger = {
  info: (message: string, context?: Record<string, unknown>) => write('info', message, context),
  warn: (message: string, context?: Record<string, unknown>) => write('warn', message, context),
  error: (message: string, context?: Record<string, unknown>) => write('error', message, context),
};
