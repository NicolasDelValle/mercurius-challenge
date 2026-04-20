import { PaymentRepository } from '@modules/payments/repositories/payment.repository';
import { ValidationResult, PaymentMethodEntity } from '../types';
import { logger } from '@shared/utils/logger';

export class PaymentMethodValidator {
  private cache = new Map<string, PaymentMethodEntity>();
  private isInitialized = false;

  constructor(private paymentRepository: PaymentRepository) {}

  async validateCode(code: string): Promise<ValidationResult> {
    await this.ensureInitialized();

    const normalizedCode = code.trim().toUpperCase();
    const cached = this.cache.get(normalizedCode);

    if (cached) {
      return {
        isValid: true,
        code: normalizedCode,
      };
    }

    return {
      isValid: false,
      error: `Medio de pago inválido: ${code}. Opciones válidas: ${Array.from(this.cache.keys()).join(', ')}`,
    };
  }

  async getValidPaymentMethods(): Promise<PaymentMethodEntity[]> {
    await this.ensureInitialized();
    return Array.from(this.cache.values());
  }

  async getPaymentMethodId(code: string): Promise<string | null> {
    await this.ensureInitialized();

    const normalizedCode = code.trim().toUpperCase();
    const method = this.cache.get(normalizedCode);
    return method ? method.id : null;
  }

  private async ensureInitialized(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    await this.loadPaymentMethods();
  }

  private async loadPaymentMethods(): Promise<void> {
    try {
      logger.debug('Loading payment methods');

      const activeMethods = await this.paymentRepository.getActivePaymentMethods();

      this.cache.clear();
      activeMethods.forEach((method) => {
        this.cache.set(method.code, method);
      });

      this.isInitialized = true;

      logger.debug('Payment methods loaded', {
        count: activeMethods.length,
        methods: activeMethods.map((m) => m.code),
      });
    } catch (error) {
      logger.error('Failed to load payment methods', { error });
      throw new Error('Failed to load payment methods');
    }
  }

  async forceRefresh(): Promise<void> {
    this.isInitialized = false;
    await this.loadPaymentMethods();
  }
}
