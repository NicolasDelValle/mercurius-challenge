import { PrismaClient, Payment, ProcessingBatch } from '@prisma/client';
import { logger } from '@shared/utils/logger';
import { CreatePaymentData } from '../types';
import { PaymentMethodEntity } from '@modules/payment-method';

export class PaymentRepository {
  constructor(private prisma: PrismaClient) {}

  async createMany(payments: CreatePaymentData[]): Promise<Payment[]> {
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const createdPayments: Payment[] = [];

        for (const payment of payments) {
          const created = await tx.payment.create({
            data: {
              customerDocument: payment.customerDocument,
              paymentDate: payment.paymentDate,
              amount: payment.amount,
              paymentMethodId: payment.paymentMethodId,
              observations: payment.observations,
              batchId: payment.batchId,
              status: 'PROCESSED',
            },
          });
          createdPayments.push(created);
        }

        return createdPayments;
      });

      logger.info('Payments created successfully', {
        count: payments.length,
        batchId: payments[0]?.batchId,
      });

      return result;
    } catch (error) {
      logger.error('Failed to create payments', { error, count: payments.length });
      throw new Error(
        `Failed to save payments: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async createBatch(data: {
    filename: string;
    totalRecords: number;
    successCount: number;
    errorCount: number;
  }): Promise<ProcessingBatch> {
    try {
      const batch = await this.prisma.processingBatch.create({
        data: {
          filename: data.filename,
          totalRecords: data.totalRecords,
          successCount: data.successCount,
          errorCount: data.errorCount,
          status: 'completed',
        },
      });

      logger.info('Processing batch created', {
        batchId: batch.id,
        filename: batch.filename,
      });

      return batch;
    } catch (error) {
      logger.error('Failed to create batch', { error, filename: data.filename });
      throw new Error(
        `Failed to create batch: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async getActivePaymentMethods(): Promise<PaymentMethodEntity[]> {
    try {
      return await this.prisma.paymentMethod.findMany({
        where: { active: true },
        select: {
          id: true,
          code: true,
          name: true,
          active: true,
          createdAt: true,
        },
        orderBy: { code: 'asc' },
      });
    } catch (error) {
      logger.error('Failed to fetch active payment methods', { error });
      throw new Error('Database operation failed');
    }
  }

  async findPaymentMethodByCode(code: string): Promise<PaymentMethodEntity | null> {
    try {
      return await this.prisma.paymentMethod.findFirst({
        where: {
          code: code.toUpperCase(),
          active: true,
        },
        select: {
          id: true,
          code: true,
          name: true,
          active: true,
          createdAt: true,
        },
      });
    } catch (error) {
      logger.error('Failed to find payment method by code', { error, code });
      return null;
    }
  }
}
