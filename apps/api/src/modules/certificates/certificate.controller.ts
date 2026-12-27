import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@course/shared';
import { certificateService } from './certificate.service.js';

export class CertificateController {
  public async listUserCertificates(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const certificates = await certificateService.listUserCertificates(req.user!.id);
      res.status(200).json({ success: true, data: certificates });
    } catch (err) {
      next(err);
    }
  }

  public async downloadCertificatePdf(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { buffer, filename } = await certificateService.getCertificatePdf(
        req.params.id as string,
        req.user!.id,
        req.user!.role as UserRole,
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'private, no-store');
      res.status(200).send(buffer);
    } catch (err) {
      next(err);
    }
  }

  public async verifyCertificate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const verification = await certificateService.verifyByNumber(
        req.params.certificateNumber as string,
      );
      res.status(200).json({ success: true, data: verification });
    } catch (err) {
      next(err);
    }
  }
}

export const certificateController = new CertificateController();
