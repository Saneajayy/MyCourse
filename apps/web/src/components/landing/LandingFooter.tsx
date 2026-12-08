'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../../config/site';
import { HalftoneImage } from './HalftoneImage';

export interface LandingFooterProps {
  showQuickLinks?: boolean;
}

export function LandingFooter({ showQuickLinks = true }: LandingFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative w-full bg-white text-[#0A0A0A] font-geom select-none">
      {/* 1. Full-Width Halftone Print Band (/split.jpg) Bookending Hero Halftone */}
      <div className="w-full border-b border-black/20">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 overflow-hidden bg-white">
          <HalftoneImage
            src="/split.jpg"
            optimizedSrc="/_next/image?url=%2Fsplit.jpg&w=1200&q=75"
            canvasWidth={1440}
            canvasHeight={400}
            cropYBias={0.08}
            alt="Industrial technician preparing hydraulic machinery in halftone print style"
            className="w-full h-[220px] sm:h-[280px] lg:h-[340px]"
          />
        </div>
      </div>

      {/* 2. Clean Swiss White Footer Links Grid */}
      <div className="w-full border-b border-black/20">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Brand Summary Column */}
            <div className="lg:col-span-5 px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-12 border-b lg:border-b-0 lg:border-r border-black/20 flex flex-col justify-between text-left">
              <div>
                <Link
                  href="/"
                  className="font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.92] text-[#0033FF] hover:opacity-90 transition-opacity"
                  aria-label="HYDRO BASICS Home"
                >
                  <span className="font-reddit font-extrabold text-[20px] sm:text-[22px] tracking-[0.01em] uppercase leading-[0.92]">
                    HYDRO
                  </span>
                  <span className="font-reddit font-extrabold text-[20px] sm:text-[22px] tracking-[0.01em] uppercase leading-[0.92]">
                    BASICS
                  </span>
                </Link>

                <p className="mt-5 max-w-[380px] text-[20px] sm:text-[22px] lg:text-[24px] font-medium leading-[1.24] tracking-[-0.02em]">
                  <span className="text-[#0A0A0A]">Practical industrial hydraulic training</span>{' '}
                  <span className="text-[#71717A]">
                    built on 25 years of real plant experience, explained step by step in simple
                    Hindi.
                  </span>
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#18181B]">
                <a
                  href={`mailto:${siteConfig.supportEmail}`}
                  className="hover:text-[#0033FF] transition-colors underline underline-offset-[3px] decoration-black/25 hover:decoration-[#0033FF]"
                >
                  {siteConfig.supportEmail}
                </a>
                <a
                  href={siteConfig.instructor.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#0033FF] transition-colors"
                >
                  <span>YouTube</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                </a>
              </div>
            </div>

            {/* Structured Navigation Columns */}
            <div
              className={`lg:col-span-7 grid ${
                showQuickLinks ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'
              }`}
            >
              {showQuickLinks && (
                <div className="border-r border-black/20 text-left flex flex-col">
                  <div className="px-6 py-4 sm:px-8 sm:py-5 border-b border-black/20 font-geist-mono uppercase text-[11px] font-medium tracking-[0.06em] text-[#71717A]">
                    Course
                  </div>
                  <nav
                    aria-label="Footer Course Links"
                    className="px-6 py-6 sm:px-8 sm:py-7 flex flex-col space-y-2.5 text-[14px] font-normal text-[#27272A]"
                  >
                    <Link href="/#overview" className="hover:text-[#0033FF] transition-colors">
                      Overview
                    </Link>
                    <Link href="/#instructor" className="hover:text-[#0033FF] transition-colors">
                      Instructor
                    </Link>
                    <Link href="/#reviews" className="hover:text-[#0033FF] transition-colors">
                      Reviews
                    </Link>
                    <Link href="/#pricing" className="hover:text-[#0033FF] transition-colors">
                      Pricing
                    </Link>
                    <Link href="/#faqs" className="hover:text-[#0033FF] transition-colors">
                      FAQs
                    </Link>
                  </nav>
                </div>
              )}

              <div className="sm:border-r border-black/20 text-left flex flex-col">
                <div className="px-6 py-4 sm:px-8 sm:py-5 border-b border-black/20 font-geist-mono uppercase text-[11px] font-medium tracking-[0.06em] text-[#71717A]">
                  Legal
                </div>
                <nav
                  aria-label="Footer Legal Links"
                  className="px-6 py-6 sm:px-8 sm:py-7 flex flex-col space-y-2.5 text-[14px] font-normal text-[#27272A]"
                >
                  <Link href="/terms" className="hover:text-[#0033FF] transition-colors">
                    Terms &amp; Conditions
                  </Link>
                  <Link href="/privacy" className="hover:text-[#0033FF] transition-colors">
                    Privacy Policy
                  </Link>
                  <Link href="/refunds" className="hover:text-[#0033FF] transition-colors">
                    Refund Policy
                  </Link>
                  <Link href="/contact" className="hover:text-[#0033FF] transition-colors">
                    Contact Support
                  </Link>
                </nav>
              </div>

              <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 border-black/20 text-left flex flex-col">
                <div className="px-6 py-4 sm:px-8 sm:py-5 border-b border-black/20 font-geist-mono uppercase text-[11px] font-medium tracking-[0.06em] text-[#71717A]">
                  Account
                </div>
                <nav
                  aria-label="Footer Account Links"
                  className="px-6 py-6 sm:px-8 sm:py-7 flex flex-col space-y-2.5 text-[14px] font-normal text-[#27272A]"
                >
                  <Link href="/login" className="hover:text-[#0033FF] transition-colors">
                    Sign in
                  </Link>
                  <Link href="/dashboard" className="hover:text-[#0033FF] transition-colors">
                    My Courses
                  </Link>
                  <Link href="/checkout" className="hover:text-[#0033FF] transition-colors">
                    Enroll Now
                  </Link>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Crisp Bottom Legal & Copyright Strip */}
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto px-2 sm:px-0 py-5 sm:py-6 flex items-center justify-center sm:justify-start text-center sm:text-left">
        <span className="text-[12.5px] text-[#71717A]">
          © {currentYear} Hydro Basics. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
