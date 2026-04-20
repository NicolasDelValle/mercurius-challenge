import { PaymentRepository } from '../repositories/payment.repository';
import { CsvService } from '@modules/csv/csv.service';
import { EmailService } from '@modules/email/email.service';
import { ProcessingSummary } from '../types';
import { logger } from '@shared/utils/logger';
import { UploadedFile } from '@shared/types/common';

export class PaymentService {
  constructor(
    private paymentRepository: PaymentRepository,
    private csvService: CsvService,
    private emailService: EmailService
  ) {}

  async processFileData(
    file: UploadedFile,
    recipientEmail: string = process.env.TEST_EMAIL || 'payments@mercurius.com'
  ): Promise<ProcessingSummary> {
    const startTime = Date.now();
    logger.info('Starting payment CSV processing', {
      filename: file.originalname,
      size: file.size,
    });

    try {
      const batch = await this.paymentRepository.createBatch({
        filename: file.originalname,
        totalRecords: 0,
        successCount: 0,
        errorCount: 0,
      });

      const processingResult = await this.csvService.processFile(
        file.buffer,
        file.originalname,
        batch.id
      );

      if (processingResult.validPayments.length > 0) {
        await this.paymentRepository.createMany(processingResult.validPayments);
      }

      let emailSent = false;
      try {
        await this.emailService.sendProcessingSummary(
          {
            batchId: batch.id,
            filename: file.originalname,
            totalRecords: processingResult.totalRecords,
            successCount: processingResult.validPayments.length,
            errorCount: processingResult.errors.length,
            processedAt: batch.createdAt,
            errors: processingResult.errors,
            emailSent: false,
          },
          recipientEmail
        );
        emailSent = true;
      } catch (emailError) {
        logger.warn('Email sending failed', {
          error: emailError,
          batchId: batch.id,
        });
      }

      const duration = Date.now() - startTime;
      logger.info('Payment processing completed', {
        batchId: batch.id,
        duration: `${duration}ms`,
        successCount: processingResult.validPayments.length,
        errorCount: processingResult.errors.length,
      });

      const summary: ProcessingSummary = {
        batchId: batch.id,
        filename: file.originalname,
        totalRecords: processingResult.totalRecords,
        successCount: processingResult.validPayments.length,
        errorCount: processingResult.errors.length,
        processedAt: batch.createdAt,
        errors: processingResult.errors,
        emailSent,
      };

      return summary;
    } catch (error) {
      logger.error('Payment processing failed', {
        error,
        filename: file.originalname,
      });
      throw error;
    }
  }
}
