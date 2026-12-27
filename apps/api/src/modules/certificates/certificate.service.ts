import crypto from 'crypto';
import { uuidv7 } from 'uuidv7';
import { EntitlementStatus, UserRole } from '@course/shared';
import { prisma } from '../../common/db/prisma.js';
import { env } from '../../config/env.js';
import { logger } from '../../common/logger/logger.js';
import { ForbiddenError, NotFoundError } from '../../common/errors/app-error.js';
import { generateCertificatePdfBuffer } from './certificate.pdf.js';

const COMPLETION_THRESHOLD_PERCENT = 90;
const DEFAULT_INSTRUCTOR_NAME = 'Mr. Hira Lal';
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function generateCertificateNumber(issuedAt = new Date()): string {
  const year = issuedAt.getFullYear();
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += CODE_ALPHABET[(bytes[i] ?? 0) % CODE_ALPHABET.length];
  }
  return `HB-${year}-${suffix}`;
}

function buildVerifyUrl(certificateNumber: string): string {
  const baseUrl = (env.APP_URL || 'https://hydrobasics.com').replace(/\/$/, '');
  return `${baseUrl}/verify/${encodeURIComponent(certificateNumber)}`;
}

export interface CertificateListItem {
  id: string;
  certificateNumber: string;
  productId: string;
  courseSlug: string;
  courseTitle: string;
  recipientName: string;
  instructorName: string;
  totalLessons: number;
  totalDurationSecs: number;
  issuedAt: string;
  verifyPath: string;
  verifyUrl: string;
}

export interface PublicCertificateVerification {
  verified: true;
  certificateNumber: string;
  recipientName: string;
  courseTitle: string;
  courseSlug: string;
  instructorName: string;
  totalLessons: number;
  issuedAt: string;
}

export class CertificateService {
  /**
   * Checks if a user has completed >= 90% of published lessons for a given course
   * and holds an active entitlement, and ensures a permanent Certificate record exists.
   */
  public async ensureCertificateIfEligible(userId: string, productId: string) {
    // Fast path: already issued
    const existing = await prisma.certificate.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (existing) {
      return existing;
    }

    const now = new Date();
    const entitlement = await prisma.entitlement.findFirst({
      where: {
        userId,
        productId,
        status: EntitlementStatus.ACTIVE,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: { id: true },
    });

    if (!entitlement) {
      return null;
    }

    const [user, product] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true },
      }),
      prisma.product.findUnique({
        where: { id: productId },
        include: {
          lessons: {
            where: { isPublished: true },
            select: { id: true, durationSeconds: true },
          },
        },
      }),
    ]);

    if (!user || !product || product.lessons.length === 0) {
      return null;
    }

    const lessonIds = product.lessons.map((l) => l.id);
    const completedCount = await prisma.lessonProgress.count({
      where: {
        userId,
        lessonId: { in: lessonIds },
        completedAt: { not: null },
      },
    });

    const percentComplete = Math.round((completedCount / lessonIds.length) * 100);
    if (percentComplete < COMPLETION_THRESHOLD_PERCENT) {
      return null;
    }

    const totalDurationSecs = product.lessons.reduce((sum, l) => sum + (l.durationSeconds || 0), 0);

    // Retry briefly in case of extremely rare certificateNumber collision
    for (let attempt = 0; attempt < 5; attempt++) {
      const issuedAt = new Date();
      const certificateNumber = generateCertificateNumber(issuedAt);
      try {
        return await prisma.certificate.create({
          data: {
            id: uuidv7(),
            certificateNumber,
            userId: user.id,
            productId: product.id,
            recipientName: user.name,
            courseTitle: product.title,
            instructorName: DEFAULT_INSTRUCTOR_NAME,
            totalLessons: lessonIds.length,
            totalDurationSecs,
            issuedAt,
          },
        });
      } catch (err: any) {
        if (err?.code === 'P2002') {
          // Check if concurrent request already created the (userId, productId) certificate
          const concurrent = await prisma.certificate.findUnique({
            where: { userId_productId: { userId, productId } },
          });
          if (concurrent) return concurrent;
          continue;
        }
        throw err;
      }
    }

    logger.error({ userId, productId }, 'Failed to generate unique certificate number');
    return null;
  }

  /**
   * Lists all earned certificates for the authenticated user, automatically issuing
   * any newly eligible certificates for courses completed >= 90%.
   */
  public async listUserCertificates(userId: string): Promise<CertificateListItem[]> {
    const now = new Date();
    const activeEntitlements = await prisma.entitlement.findMany({
      where: {
        userId,
        status: EntitlementStatus.ACTIVE,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: { productId: true },
      distinct: ['productId'],
    });

    // Auto-issue for any completed courses that don't yet have a certificate record
    for (const ent of activeEntitlements) {
      try {
        await this.ensureCertificateIfEligible(userId, ent.productId);
      } catch (err) {
        logger.warn(
          { err, userId, productId: ent.productId },
          'Failed auto-issuing certificate during list',
        );
      }
    }

    const records = await prisma.certificate.findMany({
      where: { userId },
      include: {
        product: {
          select: { slug: true, title: true },
        },
      },
      orderBy: { issuedAt: 'desc' },
    });

    return records.map((cert) => ({
      id: cert.id,
      certificateNumber: cert.certificateNumber,
      productId: cert.productId,
      courseSlug: cert.product.slug,
      courseTitle: cert.courseTitle,
      recipientName: cert.recipientName,
      instructorName: cert.instructorName,
      totalLessons: cert.totalLessons,
      totalDurationSecs: cert.totalDurationSecs,
      issuedAt: cert.issuedAt.toISOString(),
      verifyPath: `/verify/${cert.certificateNumber}`,
      verifyUrl: buildVerifyUrl(cert.certificateNumber),
    }));
  }

  /**
   * Generates the A4 Landscape PDF certificate for download.
   * IDOR protected: only the certificate owner or an ADMIN can download.
   */
  public async getCertificatePdf(
    certificateId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<{ buffer: Buffer; filename: string; certificateNumber: string }> {
    const cert = await prisma.certificate.findUnique({
      where: { id: certificateId },
    });

    if (!cert) {
      throw new NotFoundError('Certificate not found');
    }

    if (cert.userId !== requesterId && requesterRole !== UserRole.ADMIN) {
      throw new ForbiddenError('You do not have permission to download this certificate');
    }

    const buffer = await generateCertificatePdfBuffer({
      certificateNumber: cert.certificateNumber,
      recipientName: cert.recipientName,
      courseTitle: cert.courseTitle,
      instructorName: cert.instructorName,
      totalLessons: cert.totalLessons,
      issuedAt: cert.issuedAt,
      verifyUrl: buildVerifyUrl(cert.certificateNumber),
    });

    const safeNumber = cert.certificateNumber.replace(/[^A-Za-z0-9_-]/g, '_');
    return {
      buffer,
      filename: `HydroBasics-Certificate-${safeNumber}.pdf`,
      certificateNumber: cert.certificateNumber,
    };
  }

  /**
   * Public verification endpoint for QR code scans and LinkedIn credential links.
   * Exposes only public credential fields (never email, phone, or internal user ID).
   */
  public async verifyByNumber(certificateNumber: string): Promise<PublicCertificateVerification> {
    const normalized = certificateNumber.trim().toUpperCase();
    if (!normalized || normalized.length > 40) {
      throw new NotFoundError('Certificate not found');
    }

    const cert = await prisma.certificate.findUnique({
      where: { certificateNumber: normalized },
      include: {
        product: {
          select: { slug: true },
        },
      },
    });

    if (!cert) {
      throw new NotFoundError('Certificate not found');
    }

    return {
      verified: true,
      certificateNumber: cert.certificateNumber,
      recipientName: cert.recipientName,
      courseTitle: cert.courseTitle,
      courseSlug: cert.product.slug,
      instructorName: cert.instructorName,
      totalLessons: cert.totalLessons,
      issuedAt: cert.issuedAt.toISOString(),
    };
  }
}

export const certificateService = new CertificateService();
