import { Router } from 'express';
import { container } from '@config/container';
import { upload, handleMulterError } from '../middlewares/multer.middleware';
import { logger } from '@shared/utils/logger';

const router = Router();

router.post('/upload', upload.single('file'), (req, res, next) => {
  container.paymentController.uploadCSV(req, res, next).catch((error) => {
    if (error.name === 'MulterError') {
      next(handleMulterError(error));
    } else {
      next(error);
    }
  });
});

logger.debug('Payment routes registered');

export default router;
