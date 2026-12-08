import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '../../config/site';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { LandingFooter } from '../../components/landing/LandingFooter';

export const metadata: Metadata = {
  title: 'Terms & Conditions | Hydro Basics',
  description:
    'Terms and conditions governing enrollment, educational license usage, safety disclaimers, billing, and refunds on Hydro Basics.',
};

const PARAGRAPH_CLASS =
  'text-[14.5px] sm:text-[15.5px] text-[#3F3F46] font-normal leading-[1.75] text-justify [text-align-last:left] [text-justify:inter-word]';

const LIST_CLASS =
  'list-disc pl-5 space-y-2 text-[14.5px] sm:text-[15.5px] text-[#3F3F46] font-normal leading-[1.75] text-justify [text-align-last:left] [text-justify:inter-word]';

const HEADING_CLASS =
  'text-[20px] sm:text-[22px] lg:text-[24px] font-medium text-[#0A0A0A] tracking-[-0.015em] leading-[1.3]';

const SECTION_CLASS = 'px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-11 space-y-3.5';

const QUOTED_TERM_CLASS =
  'font-geist-mono inline-block text-[12px] sm:text-[12.5px] text-[#18181B] font-medium tracking-[-0.01em] bg-[#F4F4F5] border border-black/10 px-1.5 py-[1px] rounded-[4px] leading-[1.4] align-baseline';

export default function TermsPage() {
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
            TERMS &amp; CONDITIONS
          </h1>
        </div>
      </header>

      {/* Main Content Band with Full Landing Page Width & Crisp Separation Lines */}
      <main className="w-full border-b border-black/20 font-geom">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 divide-y divide-black/20 text-left">
          {/* 1 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>1. Acceptance of Terms &amp; Eligibility</h2>
            <p className={PARAGRAPH_CLASS}>
              By accessing or enrolling in any{' '}
              <strong className="font-medium text-[#0A0A0A]">{siteConfig.brandName}</strong>{' '}
              curriculum or platform resource, you agree to be bound by these Terms &amp; Conditions
              (<span className={QUOTED_TERM_CLASS}>Terms</span>). To enroll, you must be at least
              eighteen (18) years of age or possess legal parental or guardian authorization.
            </p>
            <p className={PARAGRAPH_CLASS}>
              If you are entering into this agreement on behalf of an enterprise, industrial plant,
              or educational institution, you represent and warrant that you hold full legal
              authority to bind that organization to these Terms.
            </p>
          </section>

          {/* 2 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>2. Educational License Grant &amp; 365-Day Validity</h2>
            <p className={PARAGRAPH_CLASS}>
              Upon successful payment verification, Hydro Basics grants you a limited, personal,
              non-exclusive, non-transferable, revocable single-user license to access and stream
              the enrolled course video modules, circuit diagrams, and instructional documentation.
            </p>
            <ul className={LIST_CLASS}>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Duration:</strong> Access remains
                valid for <strong className="font-medium text-[#0A0A0A]">365 calendar days</strong>{' '}
                from the official payment confirmation date.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Single-User Restriction:</strong>{' '}
                Sublicensing, sharing credentials, screen sharing in group training sessions, or
                reselling course access is strictly prohibited and constitutes copyright
                infringement.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">No Downloading:</strong> Video
                streams are delivered via secure adaptive HLS protocol. Storing or caching videos
                locally using unauthorized scrapers or browser extensions is strictly forbidden.
              </li>
            </ul>
          </section>

          {/* 3 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>3. Cryptographic Watermarking &amp; Anti-Piracy DRM</h2>
            <p className={PARAGRAPH_CLASS}>
              To prevent illegal piracy and intellectual property theft, all video streams are
              processed through dynamic digital rights management (DRM) and embed invisible
              cryptographic session hashes alongside visible floating identifiers bearing your
              registered Student ID and email.
            </p>
            <p className={PARAGRAPH_CLASS}>
              If course materials bearing your identification are discovered on torrent networks,
              Telegram channels, file-sharing repositories, or video portals, your access will be
              permanently revoked immediately without notice or refund, and Hydro Basics will
              initiate civil and criminal proceedings under the Indian Copyright Act, 1957.
            </p>
          </section>

          {/* 4 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>
              4. Single Concurrent Streaming &amp; Device Concurrency
            </h2>
            <p className={PARAGRAPH_CLASS}>
              In accordance with our anti-credential-sharing security policy, simultaneous streaming
              across multiple web browsers, computers, or mobile devices from a single account is
              blocked.
            </p>
            <p className={PARAGRAPH_CLASS}>
              If playback is initiated on a second device while a video is playing, our automated
              heartbeat monitor will terminate the first stream immediately. You may resume playback
              on your active device with one click.
            </p>
          </section>

          {/* 5 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>5. High-Pressure Hydraulic Safety Disclaimer</h2>
            <p className={PARAGRAPH_CLASS}>
              Course modules demonstrate real-world industrial fluid power systems operating under
              extreme hydraulic pressures exceeding{' '}
              <strong className="font-medium text-[#0A0A0A]">
                200 to 350 bar (3,000–5,000 PSI)
              </strong>
              . Fluid injection hazards, stored accumulator energy, high thermal levels, and sudden
              mechanical movement present severe risks of catastrophic injury or death.
            </p>
            <ul className={LIST_CLASS}>
              <li>Demonstrations are strictly for educational and conceptual understanding.</li>
              <li>Never modify live machinery without OEM schematics and service manuals.</li>
              <li>Always enforce LOTO protocols and depressurize lines before maintenance.</li>
              <li>Hydro Basics disclaims liability for equipment damage or personal injury.</li>
            </ul>
          </section>

          {/* 6 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>6. Payments, GST Tax Invoices &amp; Billing</h2>
            <p className={PARAGRAPH_CLASS}>
              Course fees are charged as a one-time tuition payment processed via RBI-authorized
              payment aggregators (including Razorpay, UPI, Net Banking, and Credit/Debit Cards).
              There are no recurring auto-debits or subscription retainers.
            </p>
            <p className={PARAGRAPH_CLASS}>
              All transactions comply with Indian Goods and Services Tax (GST) laws. If you provide
              a valid GSTIN during checkout, B2B tax invoices featuring your corporate legal entity
              name will be generated automatically and remain downloadable in your student
              dashboard.
            </p>
          </section>

          {/* 7 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>7. 7-Day Money-Back Guarantee &amp; Refund Terms</h2>
            <p className={PARAGRAPH_CLASS}>
              We stand behind the engineering quality of our curriculum. Students who enroll and
              determine that the material does not suit their requirements may request a 100% refund
              within seven (7) calendar days of purchase, subject to having watched less than 20% of
              the course lectures.
            </p>
            <p className={PARAGRAPH_CLASS}>
              For complete eligibility guidelines, exclusions, and settlement turnaround times (5–7
              business days via original payment method), please review our{' '}
              <Link
                href="/refunds"
                className="text-[#0033FF] underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity"
              >
                Refund Policy
              </Link>
              .
            </p>
          </section>

          {/* 8 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>8. Account Security &amp; Prohibited Conduct</h2>
            <p className={PARAGRAPH_CLASS}>
              You are responsible for maintaining the confidentiality of your login credentials and
              two-factor authentication (2FA) verification codes. You agree not to:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                Probe, scan, or test the vulnerability of platform APIs or authentication endpoints.
              </li>
              <li>Use automated bots, web spiders, or scrapers to extract curriculum data.</li>
              <li>
                Introduce malicious scripts, viruses, or packet-sniffing tools into user community
                features.
              </li>
              <li>
                Impersonate any person or engineering entity in discussion boards or direct
                communications.
              </li>
            </ul>
          </section>

          {/* 9 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>9. Limitation of Liability &amp; Warranty Disclaimer</h2>
            <p className={PARAGRAPH_CLASS}>
              The services and instructional materials are provided strictly on an{' '}
              <span className={QUOTED_TERM_CLASS}>as is</span> and{' '}
              <span className={QUOTED_TERM_CLASS}>as available</span> basis without warranties of
              any kind, whether express or implied. Under no circumstances shall Hydro Basics, its
              instructors, engineers, directors, or technology partners be liable for indirect,
              incidental, special, punitive, or consequential damages resulting from platform
              downtime or application of curriculum techniques.
            </p>
            <p className={PARAGRAPH_CLASS}>
              In any event, our total cumulative liability under this Agreement shall not exceed the
              actual tuition amount paid by you for the specific course enrollment.
            </p>
          </section>

          {/* 10 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>10. Governing Law &amp; Dispute Resolution</h2>
            <p className={PARAGRAPH_CLASS}>
              This Agreement shall be governed by, interpreted, and construed in accordance with the
              substantive laws of the Republic of India. Any legal action, suit, or proceeding
              arising out of or related to these Terms shall be instituted exclusively in the
              competent courts located in{' '}
              <strong className="font-medium text-[#0A0A0A]">
                {siteConfig.contact.jurisdiction}
              </strong>
              .
            </p>
          </section>

          {/* 11 */}
          <section className={SECTION_CLASS}>
            <h2 className={HEADING_CLASS}>11. Modifications to Terms</h2>
            <p className={PARAGRAPH_CLASS}>
              We reserve the right to revise or update these Terms periodically to reflect changes
              in regulatory standards, tax rates, or platform security updates. The updated version
              will be indicated by the <span className={QUOTED_TERM_CLASS}>Last Updated</span> date
              at the top of this document. Continued platform usage after amendments signifies your
              acceptance.
            </p>
            <p className={PARAGRAPH_CLASS}>
              If you have any questions about these Terms, please contact us at{' '}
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
