import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '../../config/site';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { LandingFooter } from '../../components/landing/LandingFooter';

export const metadata: Metadata = {
  title: 'Refund Policy | Hydro Basics',
  description:
    '7-day money-back guarantee, eligibility criteria, settlement timelines, and refund request procedure for Hydro Basics courses.',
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

export default function RefundPage() {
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
            REFUND POLICY
          </h1>
        </div>
      </header>

      {/* Main Content Band with Full Landing Page Width & Crisp Separation Lines */}
      <main className="w-full border-b border-black/20 font-geom">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 divide-y divide-black/20 text-left">
          {/* 1 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>1. 7-Day Money-Back Guarantee</h2>
            <p className={PARAGRAPH_CLASS}>
              Every student who enrolls in a {siteConfig.brandName} course is entitled to evaluate
              the curriculum risk-free for{' '}
              <strong className="font-medium text-[#0A0A0A]">seven (7) calendar days</strong>{' '}
              starting from the timestamp of payment confirmation. If you conclude that the course
              does not meet your technical expectations, you may submit a formal cancellation
              request for a 100% full tuition refund.
            </p>
          </section>

          {/* 2 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>2. Eligibility Criteria &amp; Progress Threshold</h2>
            <p className={PARAGRAPH_CLASS}>
              To prevent curriculum scraping and intellectual property exploitation, refund requests
              must satisfy each of the following objective criteria at the moment of application:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Curriculum Consumption:</strong> You
                must have completed less than <span className={PILL_CLASS}>20%</span> of the total
                video lecture lessons in the enrolled course, as monitored by our automated lesson
                heartbeat system.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Time Window:</strong> Your refund
                notice must be received within{' '}
                <span className={PILL_CLASS}>7 calendar days (168 hours)</span> from the exact
                transaction timestamp recorded on your tax invoice.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">No Certificate Issued:</strong> No
                completion credentials or verified engineering certificates may have been unlocked
                or generated for your account.
              </li>
            </ul>
          </section>

          {/* 3 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>3. Non-Refundable Circumstances</h2>
            <p className={PARAGRAPH_CLASS}>
              Refunds will not be approved under any of the following circumstances:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                Requests submitted after the expiration of the 7-calendar-day evaluation window.
              </li>
              <li>Accounts that have watched 20% or more of the course video curriculum.</li>
              <li>
                Accounts found in violation of our{' '}
                <Link
                  href="/terms"
                  className="text-[#0033FF] underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity"
                >
                  Terms &amp; Conditions
                </Link>{' '}
                (such as credential sharing, ripping video streams, or tampering with DRM
                watermarks).
              </li>
              <li>
                Custom corporate plant training cohorts or bulk enterprise invoices executed under
                negotiated B2B contracts.
              </li>
            </ul>
          </section>

          {/* 4 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>4. Direct Settlement &amp; Processing Timelines</h2>
            <p className={PARAGRAPH_CLASS}>
              Once your refund request is verified by our administration desk, reimbursement is
              transmitted via <strong className="font-medium text-[#0A0A0A]">Razorpay</strong>{' '}
              directly back to your original source of payment (UPI VPA, Credit Card, Debit Card, or
              Net Banking account).
            </p>
            <p className={PARAGRAPH_CLASS}>
              Depending on your bank&apos;s clearing cycles, the credit will appear on your
              statement within <span className={PILL_CLASS}>5–7 business days</span>.
            </p>
          </section>

          {/* 5 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>5. How to Submit a Refund Request</h2>
            <p className={PARAGRAPH_CLASS}>
              To request a cancellation and refund within the 7-day window, send an email with your{' '}
              <span className={PILL_CLASS}>Order ID</span> from your registered email address to{' '}
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className="text-[#0033FF] underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity"
              >
                {siteConfig.supportEmail}
              </a>{' '}
              or submit a request through our{' '}
              <Link
                href="/contact"
                className="text-[#0033FF] underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity"
              >
                Contact Support
              </Link>{' '}
              desk. Our administration team processes eligible claims within{' '}
              <span className={PILL_CLASS}>24 business hours</span>.
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
