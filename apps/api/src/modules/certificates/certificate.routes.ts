import { Router } from 'express';
import { certificateController } from './certificate.controller.js';
import { requireAuth } from '../../common/middleware/auth.js';
import { standardRateLimiter } from '../../common/middleware/rate-limiter.js';

export const certificateRouter = Router();

// Public credential verification (QR code & LinkedIn links)
certificateRouter.get(
  '/certificates/verify/:certificateNumber',
  standardRateLimiter,
  (req, res, next) => certificateController.verifyCertificate(req, res, next),
);

// Authenticated student certificate endpoints
certificateRouter.get('/certificates', requireAuth, (req, res, next) =>
  certificateController.listUserCertificates(req, res, next),
);

certificateRouter.get('/certificates/:id/download', requireAuth, (req, res, next) =>
  certificateController.downloadCertificatePdf(req, res, next),
);
