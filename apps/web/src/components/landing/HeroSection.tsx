'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HalftoneImage } from './HalftoneImage';

interface HeroSectionProps {
  courseSlug?: string;
}

export function HeroSection({ courseSlug = 'hydraulic-system-basics' }: HeroSectionProps = {}) {
  return (
    <section className="relative w-full bg-white text-[#0A0A0A] font-geom pt-12 sm:pt-16 md:pt-20 pb-10 sm:pb-14 md:pb-16 select-none">
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8 flex flex-col items-center text-center">
        {/* Uppercase eyebrow above main headline */}
        <p className="uppercase text-[#52525B] font-medium text-[11.5px] sm:text-[13px] md:text-[13.5px] leading-relaxed sm:leading-snug tracking-[0.05em] sm:tracking-[0.06em]">
          Practical hydraulic training for
          <br className="sm:hidden" /> technicians and engineers
        </p>

        {/* Main Two-Line Editorial Headline */}
        <h1 className="font-geom mt-3 sm:mt-4 text-[#0A0A0A] font-medium tracking-[-0.028em] leading-[1.08] sm:leading-[1.12] text-[33px] sm:text-[48px] md:text-[56px] lg:text-[64px]">
          Stop guessing hydraulic faults.
          <br className="hidden sm:block" /> Start finding the real cause.
        </h1>

        {/* Primary & Secondary Action Buttons */}
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          {/* Watch preview — opens the learn page directly on the free preview lesson */}
          <Link
            href={`/learn/${courseSlug}`}
            className="h-9 sm:h-[44px] md:h-[46px] px-4 sm:px-6 md:px-7 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[13.5px] sm:text-[16px] md:text-[18px] tracking-[-0.01em] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Watch preview</span>
            <ArrowRight
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] md:w-5 md:h-5 shrink-0"
              strokeWidth={1.75}
            />
          </Link>

          {/* Start learning */}
          <Link
            href="/#pricing"
            className="h-9 sm:h-[44px] md:h-[46px] px-4 sm:px-6 md:px-7 rounded-[5px] bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#111111] border border-[#D4D4D8] font-medium text-[13.5px] sm:text-[16px] md:text-[18px] tracking-[-0.01em] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
          >
            <span>Start learning</span>
            <ArrowRight
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] md:w-5 md:h-5 shrink-0"
              strokeWidth={1.75}
            />
          </Link>
        </div>
      </div>

      {/* Halftone Dot Effect Hero Image (/login.jpg) — aligned 1:1 with Outcomes border rails */}
      <div className="mt-10 sm:mt-12 md:mt-14 w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto">
        <HalftoneImage gridCols={12} gridRows={6} />
      </div>
    </section>
  );
}
