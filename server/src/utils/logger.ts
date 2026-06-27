/* eslint-disable no-console */

type LogMeta = Record<string, unknown>;

/**
 * Minimal structured logger. Swappable for pino/winston later without
 * touching call sites, since the rest of the app only depends on this
 * interface.
 */
function format(level: string, message: string, meta?: LogMeta): string {
  const timestamp = new Date().toISOString();
  const metaSuffix = meta ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level}] ${message}${metaSuffix}`;
}

export const logger = {
  info(message: string, meta?: LogMeta): void {
    console.log(format('INFO', message, meta));
  },
  warn(message: string, meta?: LogMeta): void {
    console.warn(format('WARN', message, meta));
  },
  error(message: string, meta?: LogMeta): void {
    console.error(format('ERROR', message, meta));
  },
  debug(message: string, meta?: LogMeta): void {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(format('DEBUG', message, meta));
    }
  },
};
