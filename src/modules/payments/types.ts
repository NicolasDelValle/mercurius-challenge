import type { ProcessingError } from '@shared/types/common';
import { Prisma } from '@prisma/client';

export interface CreatePaymentData {
  customerDocument: string;
  paymentDate: Date;
  amount: number | Prisma.Decimal;
  paymentMethodId: string;
  observations?: string | null;
  batchId: string;
}

export interface ProcessingSummary {
  batchId: string;
  filename: string;
  totalRecords: number;
  successCount: number;
  errorCount: number;
  processedAt: Date;
  errors: ProcessingError[];
  emailSent: boolean;
}
