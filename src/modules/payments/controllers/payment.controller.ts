import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../services/payment.service';
import { AppError } from '../../../middlewares/error-handler';
import { logger } from '@shared/utils/logger';
import { ERROR_CODES } from '@shared/constants/error-codes';
import type { UploadedFile, ProcessingError } from '@shared/types/common';

export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  async uploadCSV(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError(
          'No file uploaded. Please select a CSV file to process.',
          undefined,
          ERROR_CODES.FILE_UPLOAD_MISSING
        );
      }

      logger.info('CSV upload request received', {
        filename: req.file.originalname,
        size: req.file.size,
      });

      const result = await this.paymentService.processFileData(req.file as UploadedFile);

      res.status(200).json({
        success: true,
        data: {
          status: 'completed',
          progress: {
            total: result.totalRecords,
            processed: result.totalRecords,
            successful: result.successCount,
            failed: result.errorCount,
          },
          errors: result.errors.map((err: ProcessingError) => ({
            line: err.line,
            error: err.error,
            row: err.row,
          })),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }
}
