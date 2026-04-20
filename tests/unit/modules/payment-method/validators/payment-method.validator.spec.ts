import { PaymentMethodValidator, PaymentMethodEntity } from '@modules/payment-method';
import { PaymentRepository } from '@modules/payments/repositories/payment.repository';

jest.mock('@shared/utils/logger', () => ({
  logger: {
    debug: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('PaymentMethodValidator', () => {
  let validator: PaymentMethodValidator;
  let mockRepository: jest.Mocked<PaymentRepository>;

  const mockPaymentMethods: PaymentMethodEntity[] = [
    { id: 'uuid-1', code: 'EFECTIVO', name: 'Efectivo', active: true, createdAt: new Date() },
    {
      id: 'uuid-2',
      code: 'TARJETA',
      name: 'Tarjeta de Crédito',
      active: true,
      createdAt: new Date(),
    },
    {
      id: 'uuid-3',
      code: 'TRANSFERENCIA',
      name: 'Transferencia Bancaria',
      active: true,
      createdAt: new Date(),
    },
  ];

  beforeEach(() => {
    mockRepository = {
      getActivePaymentMethods: jest.fn(),
    } as any;

    validator = new PaymentMethodValidator(mockRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateCode', () => {
    beforeEach(() => {
      mockRepository.getActivePaymentMethods.mockResolvedValue(mockPaymentMethods);
    });

    it('should validate existing payment method code', async () => {
      const result = await validator.validateCode('EFECTIVO');

      expect(result).toEqual({
        isValid: true,
        code: 'EFECTIVO',
      });
      expect(mockRepository.getActivePaymentMethods).toHaveBeenCalledTimes(1);
    });

    it('should normalize and validate lowercase codes', async () => {
      const result = await validator.validateCode('efectivo');

      expect(result).toEqual({
        isValid: true,
        code: 'EFECTIVO',
      });
    });

    it('should trim whitespace from codes', async () => {
      const result = await validator.validateCode('  TARJETA  ');

      expect(result).toEqual({
        isValid: true,
        code: 'TARJETA',
      });
    });

    it('should reject invalid payment method code', async () => {
      const result = await validator.validateCode('BITCOIN');

      expect(result).toEqual({
        isValid: false,
        error:
          'Medio de pago inválido: BITCOIN. Opciones válidas: EFECTIVO, TARJETA, TRANSFERENCIA',
      });
    });

    it('should use cache for subsequent calls', async () => {
      await validator.validateCode('EFECTIVO');
      expect(mockRepository.getActivePaymentMethods).toHaveBeenCalledTimes(1);

      const result = await validator.validateCode('TARJETA');
      expect(result.isValid).toBe(true);
      // Cache is used, no additional DB calls
      expect(mockRepository.getActivePaymentMethods).toHaveBeenCalledTimes(1);
    });

    it('should handle repository errors', async () => {
      mockRepository.getActivePaymentMethods.mockRejectedValue(new Error('Database error'));

      await expect(validator.validateCode('EFECTIVO')).rejects.toThrow(
        'Failed to load payment methods'
      );
    });
  });

  describe('getPaymentMethodId', () => {
    beforeEach(() => {
      mockRepository.getActivePaymentMethods.mockResolvedValue(mockPaymentMethods);
    });

    it('should return UUID for valid payment method code', async () => {
      const id = await validator.getPaymentMethodId('EFECTIVO');
      expect(id).toBe('uuid-1');
    });

    it('should return null for invalid payment method code', async () => {
      const id = await validator.getPaymentMethodId('BITCOIN');
      expect(id).toBeNull();
    });

    it('should handle normalized codes', async () => {
      const id = await validator.getPaymentMethodId('tarjeta');
      expect(id).toBe('uuid-2');
    });

    it('should handle trimmed codes', async () => {
      const id = await validator.getPaymentMethodId('  TRANSFERENCIA  ');
      expect(id).toBe('uuid-3');
    });
  });

  describe('getValidPaymentMethods', () => {
    beforeEach(() => {
      mockRepository.getActivePaymentMethods.mockResolvedValue(mockPaymentMethods);
    });

    it('should return all valid payment methods', async () => {
      const methods = await validator.getValidPaymentMethods();

      expect(methods).toEqual(mockPaymentMethods);
      expect(methods).toHaveLength(3);
    });

    it('should use cache for subsequent calls', async () => {
      await validator.getValidPaymentMethods();
      expect(mockRepository.getActivePaymentMethods).toHaveBeenCalledTimes(1);

      await validator.getValidPaymentMethods();
      // Cache is used, no additional DB calls
      expect(mockRepository.getActivePaymentMethods).toHaveBeenCalledTimes(1);
    });
  });
});
