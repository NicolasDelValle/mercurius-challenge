export interface CsvRow {
  documento_cliente: string;
  fecha_pago: string;
  monto: string;
  medio_pago: string;
  observaciones?: string;
}

export interface ProcessingError {
  line: number;
  row: Record<string, unknown>;
  error: string;
}

export type UploadedFile = Express.Multer.File;
