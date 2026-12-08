import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '../../config/site';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { LandingFooter } from '../../components/landing/LandingFooter';

export const metadata: Metadata = {
  title: 'Privacy Policy | Hydro Basics',
  description:
    'How Hydro Basics collects, protects, and retains student data in compliance with RBI payment security standards and the DPDP Act, 2023.',
};

const PARAGRAPH_CLASS =
  'text-[14.5px] sm:text-[15.5px] text-[#3F3F46] font-normal leading-[1.75] text-justify [text-align-last:left] [text-justify:inter-word]';

const LIST_CLASS =
  'list-disc pl-5 space-y-2 text-[14.5px] sm:text-[15.5px] text-[#3F3F46] font-normal leading-[1.75] text-justify [text-align-last:left] [text-justify:inter-word]';

const HEADING_CLASS =
  'text-[20px] sm:text-[22px] lg:text-[24px] font-medium text-[#0A0A0A] tracking-[-0.015em] leading-[1.3]';

const SECTION_CLASS = 'px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-11 space-y-3.5';

const PILL_CLASS =
  'font-geist-mono inline-block text-[12px] sm:text-[12.5px] text-[#18181B] font-medium tracking-[-0.01em] bg-[#F4F4F5] border border-black/10 px-1.5 py-[1px] rounded-[4px] leading-[1.4] align-baseline';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] font-sans selection:bg-black/10 selection:text-[#0A0A0A] overflow-x-hidden pt-16 md:pt-[68px]">
      <LandingNavbar />

      {/* Header Band Inside Landing Page Swiss Rail */}
      <header className="w-full border-b border-black/20 font-geom">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 px-6 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20 text-center">
          <p className="font-geist-mono uppercase text-[#52525B] font-medium text-[11.5px] sm:text-[12.5px] tracking-[0.06em]">
            Last Updated January 1, 2026
          </p>
          <h1 className="mt-3 text-[#0A0A0A] uppercase font-medium tracking-[-0.025em] leading-[1.08] text-[32px] sm:text-[44px] md:text-[54px]">
            PRIVACY POLICY
          </h1>
        </div>
      </header>

      {/* Main Content Band with Full Landing Page Width & Crisp Separation Lines */}
      <main className="w-full border-b border-black/20 font-geom">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 divide-y divide-black/20 text-left">
          {/* 1 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>1. Information We Collect</h2>
            <p className={PARAGRAPH_CLASS}>
              We collect only the minimum personal data strictly necessary to authenticate course
              access, fulfill taxation compliance, and ensure platform security:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Identity &amp; Contact:</strong> Full
                legal name, verified email address, and mobile phone number for authentication and
                OTP verification.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Commercial &amp; Invoicing:</strong>{' '}
                Optional Goods &amp; Services Tax Identification Number (GSTIN) and registered
                company name for business tax credit.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Technical &amp; Telemetry:</strong>{' '}
                Anonymized browser agent, IP address, playback timestamps, and completed lesson
                progress for session resumption and anti-piracy validation.
              </li>
            </ul>
          </section>

          {/* 2 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>2. Payment Security &amp; RBI Compliance</h2>
            <p className={PARAGRAPH_CLASS}>
              All payment transactions are handled exclusively through RBI-authorized payment
              aggregator <strong className="font-medium text-[#0A0A0A]">Razorpay</strong>, operating
              under strict <span className={PILL_CLASS}>PCI-DSS Level 1</span> compliance.
            </p>
            <p className={PARAGRAPH_CLASS}>
              Hydro Basics never stores, logs, or views your credit or debit card numbers, CVVs,
              expiration dates, net banking passwords, or UPI PINs. All sensitive tokenization
              occurs within Razorpay&apos;s isolated vault.
            </p>
          </section>

          {/* 3 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>3. Zero Third-Party Data Selling</h2>
            <p className={PARAGRAPH_CLASS}>
              We uphold a strict zero-compromise policy:{' '}
              <strong className="font-medium text-[#0A0A0A]">
                we do not sell, rent, monetize, or trade your personal information or contact
                details
              </strong>{' '}
              with third-party marketing networks, telemarketers, or advertisement brokers. Your
              information is used strictly to deliver educational course services.
            </p>
          </section>

          {/* 4 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>4. Session Protection, Cookies &amp; Token Security</h2>
            <p className={PARAGRAPH_CLASS}>
              Our authentication architecture protects your account against Cross-Site Scripting
              (XSS) and session hijacking:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Volatile Memory Tokens:</strong>{' '}
                Short-lived JWT access tokens reside in client memory and are never persisted in
                accessible browser local storage.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">HttpOnly Cookies:</strong> Session
                refresh tokens are transmitted with{' '}
                <span className={PILL_CLASS}>HttpOnly; Secure; SameSite=Strict</span> attributes,
                rendering them inaccessible to malicious client scripts.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">No Tracking Cookies:</strong> We do
                not deploy third-party advertising pixels, behavioral retargeting trackers, or
                invasive cross-site beacons.
              </li>
            </ul>
          </section>

          {/* 5 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>5. Anti-Piracy Watermarking Telemetry</h2>
            <p className={PARAGRAPH_CLASS}>
              During video playback, our platform logs heartbeat telemetry (lesson position,
              playback state, and dynamic DRM token authorization). A semi-transparent overlay
              displays your registered Student ID to deter illegal screen recording. This processing
              is strictly justified under our legitimate interest in protecting intellectual
              property.
            </p>
          </section>

          {/* 6 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>6. Your Rights Under the DPDP Act, 2023</h2>
            <p className={PARAGRAPH_CLASS}>
              As a student enrolled with {siteConfig.brandName}, Indian privacy legislation grants
              you clear rights regarding your personal data:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                <strong className="font-medium text-[#0A0A0A]">
                  Right to Access &amp; Summary:
                </strong>{' '}
                Request a full summary of your processed data and enrolled curriculum history.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">
                  Right to Correction &amp; Update:
                </strong>{' '}
                Update your phone number, name spelling, or billing address directly in your
                dashboard.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Right to Erasure:</strong> Request
                deletion of your account and personal records, subject to statutory GST tax
                retention requirements.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">
                  Right to Grievance Redressal:
                </strong>{' '}
                Lodge privacy questions or data requests directly with our designated Data
                Protection Officer via our{' '}
                <Link
                  href="/contact"
                  className="text-[#0033FF] underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity"
                >
                  Contact Support
                </Link>{' '}
                desk.
              </li>
            </ul>
          </section>

          {/* 7 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>7. Data Retention Standards</h2>
            <p className={PARAGRAPH_CLASS}>
              We retain account data for the duration of your{' '}
              <strong className="font-medium text-[#0A0A0A]">365-day access license</strong> plus
              any period necessary to maintain certificate verification authenticity. Transaction
              invoices and GST tax records are retained for seven (7) years in compliance with
              Section 36 of the Central Goods and Services Tax Act, 2017.
            </p>
            <p className={PARAGRAPH_CLASS}>
              For privacy inquiries or data requests, email us at{' '}
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className="text-[#0033FF] underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity"
              >
                {siteConfig.supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
