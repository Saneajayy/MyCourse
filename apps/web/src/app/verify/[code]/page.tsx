import React from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../../../config/site';

export const dynamic = 'force-dynamic';

interface VerifiedCertificatePayload {
  verified: true;
  certificateNumber: string;
  recipientName: string;
  courseTitle: string;
  courseSlug: string;
  instructorName: string;
  totalLessons: number;
  issuedAt: string;
}

async function fetchVerification(code: string): Promise<VerifiedCertificatePayload | null> {
  try {
    const apiBase =
      process.env.INTERNAL_API_URL ||
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://localhost:4000';
    const res = await fetch(
      `${apiBase.replace(/\/$/, '')}/api/v1/certificates/verify/${encodeURIComponent(code)}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.success && json?.data?.verified) {
      return json.data as VerifiedCertificatePayload;
    }
    return null;
  } catch {
    return null;
  }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decodedCode = decodeURIComponent(code || '').trim();
  const cert = decodedCode ? await fetchVerification(decodedCode) : null;

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] font-geom flex flex-col">
      {/* Top Minimal Header */}
      <header className="w-full border-b border-black/15 bg-white">
        <div className="w-[92%] sm:w-[90%] max-w-[1120px] mx-auto h-16 flex items-center justify-between">
          <Link
            href="/"
            className="font-reddit font-extrabold text-[15px] leading-[0.95] tracking-[-0.02em] text-[#0A0A0A] select-none"
          >
            <span className="block">HYDRO</span>
            <span className="block">BASICS</span>
          </Link>

          <span className="text-[11.5px] uppercase tracking-[0.12em] text-[#71717A] font-medium">
            Credential Verification Registry
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-[92%] sm:w-[90%] max-w-[880px] mx-auto py-12 sm:py-16 lg:py-20 flex flex-col justify-center">
        {cert ? (
          <div className="border border-black/25 rounded-[4px] bg-white overflow-hidden">
            {/* Inner Double Frame Accent */}
            <div className="p-6 sm:p-10 lg:p-12">
              {/* Top Row: Verified Pill & ID */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-black/15">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[3px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11.5px] font-semibold uppercase tracking-[0.08em]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  Verified Authentic Credential
                </span>
                <span className="text-[12.5px] text-[#71717A] font-mono tracking-[0.04em]">
                  ID: {cert.certificateNumber}
                </span>
              </div>

              {/* Main Recipient & Course */}
              <div className="pt-8 pb-8">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#0033FF] font-semibold">
                  Certificate of Completion
                </p>
                <p className="mt-3 text-[13.5px] text-[#71717A]">This certifies that</p>
                <h1 className="mt-1.5 text-[30px] sm:text-[38px] lg:text-[42px] font-semibold text-[#0A0A0A] tracking-[-0.025em] leading-tight">
                  {cert.recipientName}
                </h1>
                <div className="mt-4 w-16 h-[2px] bg-[#0A0A0A]" />

                <p className="mt-5 text-[14.5px] sm:text-[15.5px] text-[#3F3F46] leading-relaxed">
                  has successfully completed the practical industrial hydraulics curriculum in
                </p>
                <h2 className="mt-2 text-[22px] sm:text-[26px] font-medium text-[#0A0A0A] tracking-[-0.015em]">
                  {cert.courseTitle}
                </h2>
              </div>

              {/* Structured Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 border border-black/15 rounded-[3px] divide-y sm:divide-y-0 sm:divide-x divide-black/15">
                <div className="p-4 sm:p-5">
                  <div className="text-[10.5px] uppercase tracking-[0.1em] text-[#71717A] font-medium">
                    Instructor
                  </div>
                  <div className="mt-1 text-[14.5px] font-medium text-[#0A0A0A]">
                    {cert.instructorName}
                  </div>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="text-[10.5px] uppercase tracking-[0.1em] text-[#71717A] font-medium">
                    Date of Issue
                  </div>
                  <div className="mt-1 text-[14.5px] font-medium text-[#0A0A0A]">
                    {formatDate(cert.issuedAt)}
                  </div>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="text-[10.5px] uppercase tracking-[0.1em] text-[#71717A] font-medium">
                    Curriculum
                  </div>
                  <div className="mt-1 text-[14.5px] font-medium text-[#0A0A0A]">
                    {cert.totalLessons > 0
                      ? `${cert.totalLessons} Video Lessons`
                      : 'Full Curriculum Completed'}
                  </div>
                </div>
              </div>

              {/* Footer Verification Attestation */}
              <div className="mt-8 pt-6 border-t border-black/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-2.5 text-[12.5px] text-[#52525B]">
                  <ShieldCheck className="w-4 h-4 text-[#0A0A0A] shrink-0 mt-0.5" />
                  <span>
                    Issued officially by <strong>{siteConfig.brandName}</strong> and recorded in the
                    permanent credential registry.
                  </span>
                </div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#0033FF] hover:opacity-80 transition-opacity shrink-0"
                >
                  <span>Explore course</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="border border-black/20 rounded-[4px] bg-white p-8 sm:p-12 text-center max-w-[540px] mx-auto">
            <div className="w-11 h-11 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <h1 className="mt-5 text-[24px] sm:text-[26px] font-medium text-[#0A0A0A] tracking-[-0.02em]">
              Certificate Not Found
            </h1>
            <p className="mt-2.5 text-[14px] text-[#52525B] leading-relaxed">
              We could not find an official credential matching{' '}
              <span className="font-mono text-[#0A0A0A] font-medium">
                {decodedCode || 'this ID'}
              </span>{' '}
              in the {siteConfig.brandName} registry. Please check the certificate ID or re-scan the
              QR code.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 text-white text-[13.5px] font-medium transition-colors"
              >
                <span>Back to HydroBasics</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
