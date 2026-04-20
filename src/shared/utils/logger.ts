type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogMetadata {
  [key: string]: unknown;
}

const Colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
} as const;

class Logger {
  private isDevelopment: boolean;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private getColorForLevel(level: LogLevel): string {
    const colorMap: Record<LogLevel, string> = {
      debug: Colors.red,
      info: Colors.blue,
      warn: Colors.blue,
      error: Colors.blue,
    };
    return colorMap[level];
  }

  private format(level: LogLevel, message: string, metadata?: LogMetadata): string {
    const timestamp = this.getTimestamp();
    const metaStr = metadata ? ` ${JSON.stringify(metadata)}` : '';
    const color = this.getColorForLevel(level);

    return `${Colors.gray}[${timestamp}]${Colors.reset} ${color}[${level.toUpperCase()}]${Colors.reset} ${message}${metaStr}`;
  }

  debug(message: string, metadata?: LogMetadata): void {
    if (this.isDevelopment) {
      console.log(this.format('debug', message, metadata));
    }
  }

  info(message: string, metadata?: LogMetadata): void {
    console.log(this.format('info', message, metadata));
  }

  warn(message: string, metadata?: LogMetadata): void {
    console.warn(this.format('warn', message, metadata));
  }

  error(message: string, metadata?: LogMetadata): void {
    console.error(this.format('error', message, metadata));
  }
}

export const logger = new Logger();
