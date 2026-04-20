import { container } from '@config/container';

export async function validatePaymentMethodCode(code: string): Promise<string> {
  const validator = container.paymentMethodValidator;
  const result = await validator.validateCode(code);

  if (!result.isValid) {
    throw new Error(result.error || `Medio de pago inválido: ${code}`);
  }

  return result.code!;
}
