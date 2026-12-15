'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface OutcomeItem {
  title: string;
  desc: string;
}

const OUTCOMES: OutcomeItem[] = [
  {
    title: 'Readable',
    desc: 'Understand circuit diagrams and trace where the hydraulic oil flows at every step.',
  },
  {
    title: 'Calculated',
    desc: 'Work out pump, cylinder and tank sizes with simple and proven plant formulas.',
  },
  {
    title: 'Controlled',
    desc: 'Learn how proportional control valves work and how to tune them on real machines.',
  },
  {
    title: 'Diagnosed',
    desc: 'Find the exact root cause of overheating, noise and pressure leakage, step by step.',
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
      className="text-[#52525B] shrink-0"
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

export function OutcomesSection({
  courseSlug = 'hydraulic-system-basics',
}: {
  courseSlug?: string;
} = {}) {
  return (
    <section
      id="outcomes"
      className="relative w-full bg-white text-[#0A0A0A] font-geom border-t border-b border-black/20 scroll-mt-24 select-none"
    >
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20">
        <div className="grid grid-cols-1 lg:grid-cols-[30%_70%]">
          {/* Left Column: Intro Copy & Action Link */}
          <div className="px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-16 border-b lg:border-b-0 lg:border-r border-black/20 flex flex-col items-start lg:items-center justify-center">
            <div className="w-fit max-w-full text-left">
              <p className="text-[#6B7280] text-[16px] sm:text-[17px] font-normal tracking-[-0.01em] leading-snug">
                What you&apos;ll learn ?
              </p>

              <h2 className="mt-3 text-[#0A0A0A] text-[30px] sm:text-[34px] lg:text-[38px] xl:text-[42px] font-medium leading-[1.13] tracking-[-0.02em]">
                From confusing
                <br />
                diagrams to
                <br />
                fixing real faults.
              </h2>

              {/* Opens the learn page directly to explore curriculum & free preview */}
              <div className="mt-7">
                <Link
                  href={`/learn/${courseSlug}`}
                  className="inline-flex items-center gap-2 text-[#0033FF] hover:opacity-80 transition-opacity text-[19px] sm:text-[20px] lg:text-[21px] font-normal tracking-[-0.01em] cursor-pointer"
                >
                  <span className="underline underline-offset-[2px] decoration-[1px] decoration-[#0033FF]/80">
                    See what we teach
                  </span>
                  <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Stretched Fractal Glass Framed 2x2 Outcomes Matrix */}
          <div className="p-5 sm:p-7 lg:px-8 lg:py-10 xl:px-10 xl:py-11 flex items-center justify-center">
            <div className="relative w-full bg-white rounded-[4px] overflow-hidden p-3.5 sm:p-4 md:p-[18px]">
              {/* Fractal Glass Background */}
              <Image
                src="/fractal-glass-5.jpg"
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover opacity-75"
              />

              {/* Crisp White 2x2 Grid Overlay */}
              <div className="relative z-10 w-full bg-white rounded-[3px] grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
                {OUTCOMES.map((item, idx) => {
                  const borderClasses =
                    idx === 0
                      ? 'border-b sm:border-r border-black/20'
                      : idx === 1
                        ? 'border-b border-black/20'
                        : idx === 2
                          ? 'border-b sm:border-b-0 sm:border-r border-black/20'
                          : '';

                  return (
                    <div
                      key={item.title}
                      className={`p-5 sm:p-6 lg:px-8 lg:py-7 flex flex-col items-start text-left ${borderClasses}`}
                    >
                      <MicroDotGridIcon />
                      <h3 className="mt-3 text-[#0A0A0A] text-[18px] sm:text-[19px] lg:text-[21px] font-medium tracking-[-0.015em] leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[#6B7280] text-[12.5px] sm:text-[13.5px] lg:text-[14px] font-normal leading-[1.55] tracking-[-0.005em]">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
