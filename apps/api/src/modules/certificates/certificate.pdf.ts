import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FONTS_DIR = path.resolve(__dirname, '../../../assets/fonts');

export interface CertificatePdfData {
  certificateNumber: string;
  recipientName: string;
  courseTitle: string;
  instructorName: string;
  totalLessons: number;
  issuedAt: Date;
  verifyUrl: string;
}

function resolveFontPath(filename: string): string | null {
  const fullPath = path.join(FONTS_DIR, filename);
  return fs.existsSync(fullPath) ? fullPath : null;
}

function formatIssueDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function displayVerifyHost(verifyUrl: string): string {
  return verifyUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

/**
 * Generates a Swiss Architectural White A4 Landscape PDF Certificate (841.89 x 595.28 pt)
 * featuring double hairline engineering borders, HydroBasics brand typography,
 * handwritten instructor signature, geometric verification seal, and scannable QR code.
 */
export async function generateCertificatePdfBuffer(data: CertificatePdfData): Promise<Buffer> {
  const qrBuffer = await QRCode.toBuffer(data.verifyUrl, {
    type: 'png',
    width: 260,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0A0A0A',
      light: '#FFFFFF',
    },
  });

  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 0,
      info: {
        Title: `Certificate of Completion - ${data.recipientName}`,
        Author: 'HydroBasics',
        Subject: `${data.courseTitle} (${data.certificateNumber})`,
        Creator: 'HydroBasics Credential Engine',
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Register bundled fonts with safe fallbacks
    const regularPath = resolveFontPath('RedditSans-Regular.ttf');
    const mediumPath = resolveFontPath('RedditSans-Medium.ttf');
    const semiBoldPath = resolveFontPath('RedditSans-SemiBold.ttf');
    const boldPath = resolveFontPath('RedditSans-Bold.ttf');
    const signaturePath = resolveFontPath('Shalimar-Regular.ttf');

    const FONT_REGULAR = regularPath ? 'BrandRegular' : 'Helvetica';
    const FONT_MEDIUM = mediumPath ? 'BrandMedium' : 'Helvetica';
    const FONT_SEMIBOLD = semiBoldPath ? 'BrandSemiBold' : 'Helvetica-Bold';
    const FONT_BOLD = boldPath ? 'BrandBold' : 'Helvetica-Bold';
    const FONT_SIGNATURE = signaturePath ? 'BrandSignature' : 'Times-Italic';

    if (regularPath) doc.registerFont('BrandRegular', regularPath);
    if (mediumPath) doc.registerFont('BrandMedium', mediumPath);
    if (semiBoldPath) doc.registerFont('BrandSemiBold', semiBoldPath);
    if (boldPath) doc.registerFont('BrandBold', boldPath);
    if (signaturePath) doc.registerFont('BrandSignature', signaturePath);

    const W = doc.page.width; // 841.89 pt
    const H = doc.page.height; // 595.28 pt

    // 1. Crisp White Sheet
    doc.rect(0, 0, W, H).fill('#FFFFFF');

    // 2. Swiss Architectural Double Border Frame
    const outerInset = 24;
    const innerInset = 32;
    const contentLeft = 66;
    const contentRight = W - 66;
    const contentWidth = contentRight - contentLeft;

    doc
      .save()
      .lineWidth(1.25)
      .strokeColor('#0A0A0A')
      .rect(outerInset, outerInset, W - outerInset * 2, H - outerInset * 2)
      .stroke()
      .restore();

    doc
      .save()
      .lineWidth(0.55)
      .strokeColor('#D4D4D8')
      .rect(innerInset, innerInset, W - innerInset * 2, H - innerInset * 2)
      .stroke()
      .restore();

    // Subtle corner engineering registration marks inside inner border
    const tick = 10;
    const tickInset = innerInset + 8;
    doc.save().lineWidth(0.75).strokeColor('#A1A1AA');
    // Top-left
    doc
      .moveTo(tickInset, tickInset + tick)
      .lineTo(tickInset, tickInset)
      .lineTo(tickInset + tick, tickInset)
      .stroke();
    // Top-right
    doc
      .moveTo(W - tickInset - tick, tickInset)
      .lineTo(W - tickInset, tickInset)
      .lineTo(W - tickInset, tickInset + tick)
      .stroke();
    // Bottom-left
    doc
      .moveTo(tickInset, H - tickInset - tick)
      .lineTo(tickInset, H - tickInset)
      .lineTo(tickInset + tick, H - tickInset)
      .stroke();
    // Bottom-right
    doc
      .moveTo(W - tickInset - tick, H - tickInset)
      .lineTo(W - tickInset, H - tickInset)
      .lineTo(W - tickInset, H - tickInset - tick)
      .stroke();
    doc.restore();

    // Subtle micro dot-grid architectural accent (top-right inside header area)
    doc.save().fillColor('#E4E4E7');
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 10; col++) {
        doc.circle(contentRight - 220 + col * 8, 56 + row * 8, 1.05).fill();
      }
    }
    doc.restore();

    // 3. Top Header Bar (y = 54 .. 110)
    // Stacked HYDRO BASICS wordmark (matches site brand logo)
    doc
      .fillColor('#0A0A0A')
      .font(FONT_BOLD)
      .fontSize(17)
      .text('HYDRO', contentLeft, 54, { lineBreak: false, characterSpacing: 0.4 });
    doc
      .fillColor('#0A0A0A')
      .font(FONT_BOLD)
      .fontSize(17)
      .text('BASICS', contentLeft, 71, { lineBreak: false, characterSpacing: 0.4 });

    // Thin vertical divider next to wordmark
    doc
      .save()
      .lineWidth(0.75)
      .strokeColor('#D4D4D8')
      .moveTo(contentLeft + 76, 56)
      .lineTo(contentLeft + 76, 89)
      .stroke()
      .restore();

    // Subtitle next to divider
    doc
      .fillColor('#52525B')
      .font(FONT_MEDIUM)
      .fontSize(8.5)
      .text('INDUSTRIAL HYDRAULICS', contentLeft + 88, 60, {
        lineBreak: false,
        characterSpacing: 1.5,
      });
    doc
      .fillColor('#71717A')
      .font(FONT_REGULAR)
      .fontSize(8.5)
      .text('PRACTICAL ENGINEERING TRAINING', contentLeft + 88, 74, {
        lineBreak: false,
        characterSpacing: 1.1,
      });

    // Top-right Verified Badge & Credential Number
    const badgeW = 136;
    const badgeH = 22;
    const badgeX = contentRight - badgeW;
    const badgeY = 56;
    doc
      .save()
      .roundedRect(badgeX, badgeY, badgeW, badgeH, 3)
      .fillAndStroke('#F4F4F5', '#D4D4D8')
      .restore();

    // Green dot inside verified pill
    doc
      .save()
      .circle(badgeX + 13, badgeY + badgeH / 2, 2.7)
      .fill('#10B981')
      .restore();

    doc
      .fillColor('#0A0A0A')
      .font(FONT_SEMIBOLD)
      .fontSize(7.8)
      .text('VERIFIED CREDENTIAL', badgeX + 22, badgeY + 6.5, {
        width: badgeW - 26,
        lineBreak: false,
        characterSpacing: 0.9,
      });

    doc
      .fillColor('#71717A')
      .font(FONT_MEDIUM)
      .fontSize(8.5)
      .text(`ID: ${data.certificateNumber}`, contentRight - 180, 84, {
        width: 180,
        align: 'right',
        lineBreak: false,
        characterSpacing: 0.6,
      });

    // Header separator hairline
    doc
      .save()
      .lineWidth(0.75)
      .strokeColor('#E4E4E7')
      .moveTo(contentLeft, 108)
      .lineTo(contentRight, 108)
      .stroke()
      .restore();

    // 4. Main Editorial Body (y = 136 .. 395)
    // Cobalt uppercase eyebrow
    doc
      .fillColor('#0033FF')
      .font(FONT_SEMIBOLD)
      .fontSize(10.5)
      .text('CERTIFICATE OF COMPLETION', contentLeft, 134, {
        width: contentWidth,
        characterSpacing: 3.0,
      });

    // "This is to certify that"
    doc
      .fillColor('#71717A')
      .font(FONT_REGULAR)
      .fontSize(11.5)
      .text('This is to certify that', contentLeft, 162, {
        width: contentWidth,
      });

    // Recipient Name (auto-scaled cleanly for long names)
    const cleanName = data.recipientName.trim() || 'Student';
    const nameFontSize = cleanName.length > 30 ? 28 : cleanName.length > 22 ? 33 : 38;
    doc
      .fillColor('#0A0A0A')
      .font(FONT_BOLD)
      .fontSize(nameFontSize)
      .text(cleanName, contentLeft, 184, {
        width: contentWidth,
        ellipsis: true,
        lineBreak: false,
      });

    // Short Swiss black accent rule under recipient name
    doc
      .save()
      .lineWidth(1.8)
      .strokeColor('#0A0A0A')
      .moveTo(contentLeft, 236)
      .lineTo(contentLeft + 84, 236)
      .stroke()
      .restore();

    // Achievement sentence
    doc
      .fillColor('#3F3F46')
      .font(FONT_REGULAR)
      .fontSize(12.5)
      .text(
        'has successfully completed the practical industrial hydraulics curriculum and demonstrated proficiency in',
        contentLeft,
        252,
        {
          width: contentWidth - 40,
          lineGap: 3,
        },
      );

    // Course Title
    doc
      .fillColor('#0A0A0A')
      .font(FONT_SEMIBOLD)
      .fontSize(22)
      .text(data.courseTitle, contentLeft, 286, {
        width: contentWidth,
        lineBreak: false,
        ellipsis: true,
      });

    // 3-Column Swiss Metadata Strip (y = 334 .. 392)
    const metaTop = 334;
    const metaHeight = 54;
    const colW = contentWidth / 3;

    doc
      .save()
      .lineWidth(0.75)
      .strokeColor('#E4E4E7')
      .rect(contentLeft, metaTop, contentWidth, metaHeight)
      .stroke()
      .moveTo(contentLeft + colW, metaTop)
      .lineTo(contentLeft + colW, metaTop + metaHeight)
      .stroke()
      .moveTo(contentLeft + colW * 2, metaTop)
      .lineTo(contentLeft + colW * 2, metaTop + metaHeight)
      .stroke()
      .restore();

    const metaItems = [
      {
        label: 'CURRICULUM COMPLETED',
        value:
          data.totalLessons > 0
            ? `${data.totalLessons} Video Lessons`
            : 'Full Masterclass Curriculum',
      },
      {
        label: 'DATE OF ISSUE',
        value: formatIssueDate(data.issuedAt),
      },
      {
        label: 'CERTIFICATE NUMBER',
        value: data.certificateNumber,
      },
    ];

    metaItems.forEach((item, index) => {
      const cellX = contentLeft + index * colW + 16;
      doc
        .fillColor('#71717A')
        .font(FONT_MEDIUM)
        .fontSize(7.5)
        .text(item.label, cellX, metaTop + 12, {
          width: colW - 32,
          characterSpacing: 1.1,
          lineBreak: false,
        });
      doc
        .fillColor('#0A0A0A')
        .font(FONT_SEMIBOLD)
        .fontSize(12)
        .text(item.value, cellX, metaTop + 27, {
          width: colW - 32,
          lineBreak: false,
          ellipsis: true,
        });
    });

    // 5. Bottom Footer Row (y = 420 .. 540)
    // Left: Instructor Signature Block
    const sigX = contentLeft;
    const sigLineY = 484;
    const sigText = data.instructorName.replace(/^Mr\.\s*/i, '').trim() || 'Hira Lal';

    doc
      .fillColor('#0A0A0A')
      .font(FONT_SIGNATURE)
      .fontSize(signaturePath ? 40 : 24)
      .text(sigText, sigX, signaturePath ? 437 : 454, {
        width: 210,
        lineBreak: false,
      });

    doc
      .save()
      .lineWidth(0.75)
      .strokeColor('#A1A1AA')
      .moveTo(sigX, sigLineY)
      .lineTo(sigX + 190, sigLineY)
      .stroke()
      .restore();

    doc
      .fillColor('#0A0A0A')
      .font(FONT_SEMIBOLD)
      .fontSize(11)
      .text(data.instructorName, sigX, sigLineY + 8, {
        width: 210,
        lineBreak: false,
      });

    doc
      .fillColor('#71717A')
      .font(FONT_REGULAR)
      .fontSize(9)
      .text('Lead Hydraulic Specialist · HydroBasics', sigX, sigLineY + 23, {
        width: 230,
        lineBreak: false,
      });

    // Center: Minimal Architectural Verification Seal
    const sealCx = W / 2 - 12;
    const sealCy = 478;
    doc
      .save()
      .lineWidth(1.1)
      .strokeColor('#0A0A0A')
      .circle(sealCx, sealCy, 38)
      .stroke()
      .lineWidth(0.5)
      .strokeColor('#A1A1AA')
      .circle(sealCx, sealCy, 33)
      .stroke()
      .restore();

    doc
      .fillColor('#0A0A0A')
      .font(FONT_BOLD)
      .fontSize(7.5)
      .text('HYDRO', sealCx - 30, sealCy - 21, {
        width: 60,
        align: 'center',
        characterSpacing: 0.9,
        lineBreak: false,
      });
    doc
      .fillColor('#0A0A0A')
      .font(FONT_BOLD)
      .fontSize(7.5)
      .text('BASICS', sealCx - 30, sealCy - 12, {
        width: 60,
        align: 'center',
        characterSpacing: 0.9,
        lineBreak: false,
      });
    doc
      .save()
      .lineWidth(0.6)
      .strokeColor('#D4D4D8')
      .moveTo(sealCx - 16, sealCy - 1)
      .lineTo(sealCx + 16, sealCy - 1)
      .stroke()
      .restore();
    doc
      .fillColor('#0033FF')
      .font(FONT_SEMIBOLD)
      .fontSize(6.6)
      .text('OFFICIAL', sealCx - 30, sealCy + 4, {
        width: 60,
        align: 'center',
        characterSpacing: 1.0,
        lineBreak: false,
      });
    doc
      .fillColor('#71717A')
      .font(FONT_REGULAR)
      .fontSize(6.5)
      .text(String(data.issuedAt.getFullYear()), sealCx - 30, sealCy + 14, {
        width: 60,
        align: 'center',
        lineBreak: false,
      });

    // Right: QR Code Verification Box
    const qrBoxSize = 78;
    const qrBoxX = contentRight - qrBoxSize;
    const qrBoxY = 436;

    doc
      .save()
      .lineWidth(0.75)
      .strokeColor('#D4D4D8')
      .roundedRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 3)
      .stroke()
      .restore();

    doc.image(qrBuffer, qrBoxX + 4, qrBoxY + 4, {
      width: qrBoxSize - 8,
      height: qrBoxSize - 8,
    });

    // Text to the left of QR code (right-aligned cleanly against QR box)
    const qrTextWidth = 178;
    const qrTextX = qrBoxX - qrTextWidth - 14;
    doc
      .fillColor('#0A0A0A')
      .font(FONT_SEMIBOLD)
      .fontSize(8.5)
      .text('SCAN TO VERIFY', qrTextX, qrBoxY + 14, {
        width: qrTextWidth,
        align: 'right',
        characterSpacing: 1.1,
        lineBreak: false,
      });
    doc
      .fillColor('#52525B')
      .font(FONT_REGULAR)
      .fontSize(8)
      .text('Scan the QR code or visit:', qrTextX, qrBoxY + 30, {
        width: qrTextWidth,
        align: 'right',
        lineBreak: false,
      });
    doc
      .fillColor('#0033FF')
      .font(FONT_MEDIUM)
      .fontSize(7.8)
      .text(displayVerifyHost(data.verifyUrl), qrTextX, qrBoxY + 44, {
        width: qrTextWidth,
        align: 'right',
        lineBreak: false,
        ellipsis: true,
      });
    doc
      .fillColor('#71717A')
      .font(FONT_REGULAR)
      .fontSize(7.5)
      .text('Online authenticity registry', qrTextX, qrBoxY + 58, {
        width: qrTextWidth,
        align: 'right',
        lineBreak: false,
      });

    doc.end();
  });
}
