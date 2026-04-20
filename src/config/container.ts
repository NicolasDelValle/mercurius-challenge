import { PaymentRepository } from '@modules/payments/repositories/payment.repository';
import { PaymentService } from '@modules/payments/services/payment.service';
import { PaymentController } from '@modules/payments/controllers/payment.controller';
import { PaymentMethodValidator } from '@modules/payment-method';
import { CsvService } from '@modules/csv/csv.service';
import { EmailService } from '@modules/email/email.service';
import { prisma } from '@config/database';
import { logger } from '@shared/utils/logger';

export class Container {
  private static instance: Container;
  private _paymentRepository?: PaymentRepository;
  private _paymentMethodValidator?: PaymentMethodValidator;
  private _csvService?: CsvService;
  private _emailService?: EmailService;
  private _paymentService?: PaymentService;
  private _paymentController?: PaymentController;

  private constructor() {}

  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  static reset(): void {
    Container.instance = new Container();
    logger.info('Container instance reset - fresh configuration loaded');
  }

  get paymentRepository(): PaymentRepository {
    if (!this._paymentRepository) {
      this._paymentRepository = new PaymentRepository(prisma);
      logger.debug('PaymentRepository instantiated');
    }
    return this._paymentRepository;
  }

  get paymentMethodValidator(): PaymentMethodValidator {
    if (!this._paymentMethodValidator) {
      this._paymentMethodValidator = new PaymentMethodValidator(this.paymentRepository);
      logger.debug('PaymentMethodValidator instantiated');
    }
    return this._paymentMethodValidator;
  }

  get csvService(): CsvService {
    if (!this._csvService) {
      this._csvService = new CsvService(this.paymentMethodValidator);
      logger.debug('CsvService instantiated');
    }
    return this._csvService;
  }

  get emailService(): EmailService {
    if (!this._emailService) {
      this._emailService = new EmailService();
      logger.debug('EmailService instantiated');
    }
    return this._emailService;
  }

  get paymentService(): PaymentService {
    if (!this._paymentService) {
      this._paymentService = new PaymentService(
        this.paymentRepository,
        this.csvService,
        this.emailService
      );
      logger.debug('PaymentService instantiated');
    }
    return this._paymentService;
  }

  get paymentController(): PaymentController {
    if (!this._paymentController) {
      this._paymentController = new PaymentController(this.paymentService);
      logger.debug('PaymentController instantiated');
    }
    return this._paymentController;
  }

  reset(): void {
    this._paymentRepository = undefined;
    this._paymentMethodValidator = undefined;
    this._csvService = undefined;
    this._emailService = undefined;
    this._paymentService = undefined;
    this._paymentController = undefined;
    logger.debug('Container reset');
  }
}

export const container = Container.getInstance();
