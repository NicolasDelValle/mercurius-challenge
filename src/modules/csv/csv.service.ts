import csvParser from 'csv-parser';
import { Readable } from 'stream';
import { parse, isValid, isFuture } from 'date-fns';
import { PaymentMethodValidator } from '@modules/payment-method';
import { logger } from '@shared/utils/logger';
import { CsvRow, ProcessingError } from '@shared/types/common';
import { AppError } from '@/middlewares/error-handler';
import { ERROR_CODES } from '@shared/constants/error-codes';

const DATE_FORMATS = ['dd/MM/yyyy', 'dd-MM-yyyy', 'dd.MM.yyyy', 'yyyy-MM-dd'];

export interface ProcessedPayment {
  customerDocument: string;
  paymentDate: Date;
  amount: number;
  paymentMethodId: string;
  observations?: string;
  batchId: string;
}

export interface CsvProcessingResult {
  totalRecords: number;
  validPayments: ProcessedPayment[];
  errors: ProcessingError[];
}

export class CsvService {
  constructor(private paymentMethodValidator: PaymentMethodValidator) {}

  async processFile(
    fileBuffer: Buffer,
    filename: string,
    batchId: string
  ): Promise<CsvProcessingResult> {
    const startTime = Date.now();
    logger.info('Starting CSV file processing', { filename, size: fileBuffer.length, batchId });

    try {
      const rows = await this.parseCSV(fileBuffer);

      if (rows.length === 0) {
        throw new Error('CSV file is empty');
      }

      const { validPayments, errors } = await this.processRows(rows, batchId);

      const duration = Date.now() - startTime;
      logger.info('CSV processing completed', {
        filename,
        batchId,
        duration: `${duration}ms`,
        totalRecords: rows.length,
        validPayments: validPayments.length,
        errors: errors.length,
      });

      return {
        totalRecords: rows.length,
        validPayments,
        errors,
      };
    } catch (error) {
      logger.error('CSV processing failed', { error, filename, batchId });
      throw error;
    }
  }

  private async parseCSV(buffer: Buffer): Promise<CsvRow[]> {
    if (buffer.length === 0) {
      logger.warn('Empty buffer provided to CSV parser');
      return [];
    }

    return new Promise((resolve, reject) => {
      const rows: CsvRow[] = [];
      const errors: string[] = [];

      const stream = Readable.from(buffer);

      stream
        .pipe(
          csvParser({
            separator: ',',
            mapHeaders: ({ header }) => header.trim(),
            mapValues: ({ value }) => value.trim(),
          })
        )
        .on('data', (row: CsvRow) => {
          rows.push(row);
        })
        .on('error', (error: Error) => {
          logger.error('CSV parsing error', { error });
          errors.push(error.message);
        })
        .on('end', () => {
          if (errors.length > 0) {
            reject(
              new AppError(
                `CSV parsing failed: ${errors.join(', ')}`,
                undefined,
                ERROR_CODES.CSV_PARSING_FAILED,
                { errors }
              )
            );
          } else {
            logger.info('CSV parsed successfully', { rowCount: rows.length });
            resolve(rows);
          }
        });
    });
  }

  private async processRows(
    rows: CsvRow[],
    batchId: string
  ): Promise<{ validPayments: ProcessedPayment[]; errors: ProcessingError[] }> {
    const validPayments: ProcessedPayment[] = [];
    const errors: ProcessingError[] = [];

    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      const lineNumber = index + 1;

      try {
        const payment = await this.validateAndTransformRow(row, batchId);
        validPayments.push(payment);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Error de validación';
        errors.push({
          line: lineNumber,
          row: row as unknown as Record<string, unknown>,
          error: `Línea ${lineNumber}: ${errorMessage}`,
        });
      }
    }

    logger.debug('Row processing completed', {
      totalRows: rows.length,
      validPayments: validPayments.length,
      errors: errors.length,
    });

    return { validPayments, errors };
  }

  private async validateAndTransformRow(row: CsvRow, batchId: string): Promise<ProcessedPayment> {
    const customerDocument = row.documento_cliente?.trim();
    if (!customerDocument || customerDocument.length === 0) {
      throw new Error('El documento del cliente es requerido');
    }
    if (customerDocument.length > 20) {
      throw new Error(
        `El documento del cliente es muy largo: ${customerDocument.length} caracteres (máximo: 20)`
      );
    }

    let parsedDate: Date | null = null;
    for (const format of DATE_FORMATS) {
      const date = parse(row.fecha_pago, format, new Date());
      if (isValid(date)) {
        parsedDate = date;
        break;
      }
    }
    if (!parsedDate) {
      throw new Error(
        `Formato de fecha inválido: ${row.fecha_pago}. Use: dd/MM/yyyy, dd-MM-yyyy, dd.MM.yyyy, o yyyy-MM-dd`
      );
    }
    if (isFuture(parsedDate)) {
      throw new Error('La fecha de pago no puede ser futura. Use la fecha de hoy o anterior');
    }

    const amount = parseFloat(row.monto);
    if (isNaN(amount)) {
      throw new Error(`Formato de monto inválido: "${row.monto}". Ingrese un número válido`);
    }
    if (amount <= 0) {
      throw new Error(`El monto debe ser mayor que cero. Valor actual: ${amount}`);
    }

    const paymentMethodId = await this.paymentMethodValidator.getPaymentMethodId(
      row.medio_pago.trim()
    );
    if (!paymentMethodId) {
      const validMethods = await this.paymentMethodValidator.getValidPaymentMethods();
      const validCodes = validMethods.map((m) => m.code).join(', ');
      throw new Error(`Medio de pago inválido: ${row.medio_pago}. Opciones válidas: ${validCodes}`);
    }

    return {
      customerDocument,
      paymentDate: parsedDate,
      amount,
      paymentMethodId,
      observations: row.observaciones?.trim() || undefined,
      batchId,
    };
  }
}
