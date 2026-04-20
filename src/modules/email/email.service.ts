import * as nodemailer from 'nodemailer';
import { generateProcessingSummaryEmail } from './templates/processing-summary.template';
import { ProcessingSummary } from '@modules/payments/types';
import { logger } from '@shared/utils/logger';
import { getEmailConfig } from '@config/email';

interface EmailData {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export class EmailService {
  private emailConfig = getEmailConfig();

  async sendProcessingSummary(data: ProcessingSummary, recipientEmail: string): Promise<void> {
    try {
      const html = generateProcessingSummaryEmail(data);

      await this.send({
        to: recipientEmail,
        subject: `Payment Processing Complete - ${data.filename}`,
        html,
      });

      logger.info('Processing summary email sent', {
        batchId: data.batchId,
        recipient: recipientEmail,
        successCount: data.successCount,
        errorCount: data.errorCount,
      });
    } catch (error) {
      logger.error('Failed to send processing summary email', {
        error,
        batchId: data.batchId,
      });
      throw error;
    }
  }

  private async send(emailData: EmailData): Promise<void> {
    if (this.emailConfig.mock) {
      await this.mockSend(emailData);
    } else {
      await this.smtpSend(emailData);
    }
  }

  private async mockSend(emailData: EmailData): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100));

    const truncatedHtml =
      emailData.html.length > 200 ? `${emailData.html.substring(0, 200)}...` : emailData.html;

    logger.info('Mock Email sent (not actually sent)', {
      to: emailData.to,
      from: emailData.from || 'mercurius@example.com',
      subject: emailData.subject,
      html: truncatedHtml,
    });
  }

  private async smtpSend(emailData: EmailData): Promise<void> {
    const transporter = nodemailer.createTransport({
      host: this.emailConfig.host,
      port: this.emailConfig.port,
      secure: this.emailConfig.secure,
      auth: this.emailConfig.auth,
    });

    const mailOptions = {
      from: emailData.from || this.emailConfig.from,
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.html,
    };

    await transporter.sendMail(mailOptions);

    logger.info('Email sent successfully', {
      to: emailData.to,
      subject: emailData.subject,
    });
  }
}
