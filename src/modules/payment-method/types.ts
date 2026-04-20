import type { PaymentMethod } from '@prisma/client';

export type PaymentMethodEntity = PaymentMethod;

export interface ValidationResult {
  isValid: boolean;
  code?: string;
  error?: string;
}
