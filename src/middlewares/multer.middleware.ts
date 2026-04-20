import multer from 'multer';
import path from 'path';
import { AppError } from './error-handler';
import { ERROR_CODES } from '@shared/constants/error-codes';

const MEGABYTE_IN_BYTES = 1024 * 1024;
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '5242880', 10);

const multerConfig: multer.Options = {
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ['text/csv', 'application/csv', 'text/plain'];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(
        new AppError(
          'Invalid file type. Only CSV files are allowed',
          undefined,
          ERROR_CODES.FILE_UPLOAD_INVALID_TYPE
        ) as unknown as Error
      );
    }

    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.csv') {
      return cb(
        new AppError(
          'Invalid file extension. Only .csv files are allowed',
          undefined,
          ERROR_CODES.FILE_UPLOAD_INVALID_TYPE
        ) as unknown as Error
      );
    }

    cb(null, true);
  },
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
};

export const upload = multer(multerConfig);

export function handleMulterError(error: unknown): AppError {
  if (error instanceof multer.MulterError) {
    const maxSizeInMB = MAX_FILE_SIZE / MEGABYTE_IN_BYTES;

    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        return new AppError(
          `File size exceeds the maximum limit of ${maxSizeInMB}MB`,
          undefined,
          ERROR_CODES.FILE_UPLOAD_TOO_LARGE
        );
      case 'LIMIT_FILE_COUNT':
        return new AppError(
          'Only one file can be uploaded at a time',
          undefined,
          ERROR_CODES.FILE_UPLOAD_INVALID_TYPE
        );
      case 'LIMIT_UNEXPECTED_FILE':
        return new AppError(
          'Unexpected field name. Expected field name is "file"',
          undefined,
          ERROR_CODES.FILE_UPLOAD_INVALID_TYPE
        );
      default:
        return new AppError(error.message, undefined, ERROR_CODES.FILE_UPLOAD_CORRUPTED);
    }
  }

  const errorMessage = error instanceof Error ? error.message : 'File upload failed';
  return new AppError(errorMessage, undefined, ERROR_CODES.FILE_UPLOAD_CORRUPTED);
}
