import { Router } from 'express';
import { logger } from '@shared/utils/logger';
import paymentRoutes from './payment.routes';

const router = Router();

router.use('/payments', paymentRoutes);

logger.debug('Routes registered');

export default router;
