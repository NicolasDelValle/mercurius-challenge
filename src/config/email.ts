import { logger } from '@shared/utils/logger';

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: {
    name: string;
    address: string;
  };
  mock: boolean;
}

export function getEmailConfig(): EmailConfig {
  const emailSecure = process.env.EMAIL_SECURE === 'true' && process.env.EMAIL_PORT !== '587';

  const config: EmailConfig = {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: emailSecure,
    auth: {
      user: process.env.EMAIL_FROM || '',
      pass: process.env.EMAIL_PASS || '',
    },
    from: {
      name: process.env.EMAIL_FROM_NAME || 'Mercurius Payments',
      address: process.env.EMAIL_FROM || 'noreply@mercurius.com',
    },
    mock: process.env.EMAIL_MOCK === 'true',
  };

  if (!config.mock && (!config.auth.user || !config.auth.pass)) {
    logger.warn(
      'Email credentials not configured. Set EMAIL_MOCK=true for testing or provide EMAIL_FROM and EMAIL_PASS'
    );
  }

  logger.info('Email configuration loaded', {
    host: config.host,
    port: config.port,
    secure: config.secure,
    mock: config.mock,
    from: config.from.address,
  });

  return config;
}
