export class Logger {
  static debug(context: string, message: string, data?: unknown) {
    if (import.meta.env?.MODE === 'production') return; // Silence debug in prod
    console.debug(`[DEBUG][${context}] ${message}`, data ? data : '');
  }

  static info(context: string, message: string, data?: unknown) {
    console.info(`[INFO][${context}] ${message}`, data ? data : '');
  }

  static warn(context: string, message: string, data?: unknown) {
    console.warn(`[WARN][${context}] ${message}`, data ? data : '');
  }

  static error(context: string, message: string, data?: unknown) {
    console.error(`[ERROR][${context}] ${message}`, data ? data : '');
  }
};
