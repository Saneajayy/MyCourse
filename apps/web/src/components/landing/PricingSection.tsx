'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  priceFormatted?: string;
  originalPriceFormatted?: string;
  courseSlug?: string;
}

interface PricingFeature {
  title: string;
  desc: string;
}

const PRICING_FEATURES: PricingFeature[] = [
  {
    title: '60+ video lessons',
    desc: 'Step-by-step lessons taught entirely in simple Hindi.',
  },
  {
    title: '12 months of access',
    desc: 'Watch and rewatch every lesson at your own pace.',
  },
  {
    title: 'Certificate of completion',
    desc: 'Download it after you finish all the lessons.',
  },
  {
    title: 'Learn on any device',
    desc: 'Works on your phone, tablet or laptop, even on 4G.',
  },
  {
    title: 'Progress tracking',
    desc: 'Pick up exactly where you left off, on any device.',
  },
  {
    title: 'Free preview lessons',
    desc: 'Try the teaching style before you decide to buy.',
  },
];

function MicroDotGridIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="text-white/85 shrink-0"
    >
      <circle cx="1.75" cy="1.75" r="1.1" fill="currentColor" />
      <circle cx="6.5" cy="1.75" r="1.1" fill="currentColor" />
      <circle cx="11.25" cy="1.75" r="1.1" fill="currentColor" />
      <circle cx="1.75" cy="6.5" r="1.1" fill="currentColor" />
      <circle cx="6.5" cy="6.5" r="1.1" fill="currentColor" />
      <circle cx="11.25" cy="6.5" r="1.1" fill="currentColor" />
      <circle cx="1.75" cy="11.25" r="1.1" fill="currentColor" />
      <circle cx="6.5" cy="11.25" r="1.1" fill="currentColor" />
      <circle cx="11.25" cy="11.25" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function PricingSection({ priceFormatted = '₹4,999' }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="relative w-full bg-white text-[#0A0A0A] font-geom border-b border-black/20 scroll-mt-24 select-none"
    >
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20">
        <div className="grid grid-cols-1 lg:grid-cols-[32%_68%]">
          {/* Left Column: Offer Summary, Dynamic Price & Checkout CTA */}
          <div className="border-b lg:border-b-0 lg:border-r border-black/20 flex flex-col justify-between">
            <div className="flex-1 px-6 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 flex flex-col items-start lg:items-center justify-center">
              <div className="w-fit max-w-full text-left">
                <h2 className="text-[28px] sm:text-[32px] lg:text-[36px] xl:text-[40px] font-medium leading-[1.15] tracking-[-0.02em]">
                  <span className="block text-[#0A0A0A]">One course.</span>
                  <span className="block text-[#0A0A0A]">One payment.</span>
                  <span className="block text-[#71717A]">Everything you</span>
                  <span className="block text-[#71717A]">need to learn</span>
                  <span className="block text-[#71717A]">hydraulics.</span>
                </h2>

                {/* Price Display */}
                <div className="mt-6 sm:mt-7 text-[#0A0A0A] text-[48px] sm:text-[54px] lg:text-[58px] xl:text-[64px] font-normal tracking-[-0.03em] leading-none">
                  {priceFormatted}
                </div>

                {/* Checkout Now Link */}
                <div className="mt-5 sm:mt-6">
                  <Link
                    href="/checkout"
                    className="inline-flex items-center gap-2 text-[#0033FF] hover:opacity-80 transition-opacity text-[17px] sm:text-[18.5px] lg:text-[19.5px] font-normal tracking-[-0.01em]"
                  >
                    <span className="underline underline-offset-[2px] decoration-[1px] decoration-[#0033FF]/80">
                      Checkout now
                    </span>
                    <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom New Year Sale Strip */}
            <div className="border-t border-black/20 bg-[#0A0A0A] px-6 py-3.5 sm:px-8 lg:px-10 flex items-center justify-center text-center">
              <span className="text-[12px] sm:text-[12.5px] text-white/95 font-normal leading-snug">
                Use coupon{' '}
                <span className="mx-1 font-semibold text-[#D4FF00] tracking-[0.04em] select-text">
                  NEWYEAR27
                </span>{' '}
                to get course at{' '}
                <span className="ml-1 font-semibold text-[#D4FF00] tracking-[0.04em]">₹3,999</span>
              </span>
            </div>
          </div>

          {/* Right Column: Slate-to-Cobalt Gradient + Fine Engineering Grid + 6 Stacked Feature Rows */}
          <div
            className="relative overflow-hidden flex flex-col justify-between"
            style={{
              background:
                'linear-gradient(180deg, #525254 0%, #494F5E 32%, #3C4A6D 68%, #294378 100%)',
            }}
          >
            {/* Very thin vertical & horizontal engineering graph-paper grid lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255, 255, 255, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.065) 1px, transparent 1px)',
                backgroundSize: '10px 10px',
              }}
            />

            {/* 6 Feature Rows */}
            <div className="relative z-10 flex flex-col divide-y divide-white/25 h-full justify-between">
              {PRICING_FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="pl-4 pr-6 py-3.5 sm:pl-5 sm:pr-8 sm:py-3.5 lg:pl-6 lg:pr-10 lg:py-4 flex items-start gap-4 text-left flex-1 justify-center flex-col"
                >
                  <div className="flex flex-col">
                    <div className="flex items-center gap-3.5 sm:gap-4">
                      <MicroDotGridIcon />
                      <h3 className="text-white text-[22px] sm:text-[24px] lg:text-[26px] font-normal tracking-[-0.015em] leading-[1.15]">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="mt-0.5 pl-[27px] sm:pl-[29px] text-white/75 text-[15px] sm:text-[16px] lg:text-[17px] font-normal leading-[1.35]">
                      {feature.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
