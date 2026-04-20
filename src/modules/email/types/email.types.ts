import type { ProcessingBatch } from '@prisma/client';
import type { CsvRow } from '@shared/types/common';

/**
 * Email notification data for email service
 */
export interface EmailNotificationData {
  to: string;
  subject: string;
  batch: ProcessingBatch;
  errors?: Array<{
    row: number;
    data: CsvRow;
    error: string;
  }>;
}
