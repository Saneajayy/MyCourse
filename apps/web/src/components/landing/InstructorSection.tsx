'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../../config/site';

interface InstructorHighlight {
  title: string;
  desc: string;
}

const INSTRUCTOR_HIGHLIGHTS: InstructorHighlight[] = [
  {
    title: '25 years on the plant floor',
    desc: 'Worked extensively with pumps, valves, cylinders and hydraulic power packs.',
  },
  {
    title: '70,000+ YouTube learners',
    desc: 'Over 7 years simplifying complex hydraulic systems in clear, simple Hindi.',
  },
  {
    title: 'Real faults, zero textbook fluff',
    desc: 'Step-by-step troubleshooting skills you can apply at your workplace right away.',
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

export function InstructorSection() {
  const highlightsRef = useRef<HTMLDivElement | null>(null);
  const [areHighlightsVisible, setAreHighlightsVisible] = useState(false);

  useEffect(() => {
    const el = highlightsRef.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setAreHighlightsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setAreHighlightsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.25,
        rootMargin: '0px 0px -40px 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="instructor"
      className="relative w-full bg-white text-[#0A0A0A] font-geom border-b border-black/20 scroll-mt-24 select-none"
    >
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20">
        <div className="grid grid-cols-1 lg:grid-cols-[58%_42%]">
          {/* Left Column: Heading, Concise Summary, 3 Structured Proof Rows & YouTube Link */}
          <div className="px-6 py-12 sm:px-10 sm:py-14 lg:px-14 xl:px-16 lg:py-16 border-b lg:border-b-0 lg:border-r border-black/20 flex flex-col justify-center text-left">
            <h2 className="text-[30px] sm:text-[34px] lg:text-[38px] xl:text-[42px] font-medium leading-[1.16] tracking-[-0.02em]">
              <span className="block text-[#0A0A0A]">Hydraulics explained simply by</span>
              <span className="block text-[#71717A]">someone who works with it daily.</span>
            </h2>

            {/* Concise 2-3 Line Executive Summary */}
            <p className="mt-5 sm:mt-6 max-w-[600px] text-[#3F3F46] text-[14.5px] sm:text-[15.5px] font-normal leading-[1.6] tracking-[-0.005em]">
              Mr. Hira Lal brings decades of hands-on plant work rather than textbook theory,
              helping you read circuit diagrams, choose the right pumps, and solve real faults with
              confidence.
            </p>

            {/* 3 Crisp Hairline-Divided Credential Rows (Staggered One-Time Scroll Reveal) */}
            <div ref={highlightsRef} className="mt-6 sm:mt-7 max-w-[600px]">
              {INSTRUCTOR_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={item.title}
                  style={{
                    transitionDelay: areHighlightsVisible ? `${idx * 140}ms` : '0ms',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`py-3.5 sm:py-4 flex flex-col border-t ${
                    idx === 0 ? 'border-black/20' : 'border-black/15'
                  } ${
                    idx === INSTRUCTOR_HIGHLIGHTS.length - 1 ? 'border-b border-b-black/20' : ''
                  } transition-all duration-700 will-change-transform ${
                    areHighlightsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <MicroDotGridIcon />
                    <h3 className="text-[#0A0A0A] text-[16.5px] sm:text-[18px] font-medium tracking-[-0.015em] leading-snug">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-0.5 pl-[27px] text-[#6B7280] text-[13px] sm:text-[14px] font-normal leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* YouTube Channel CTA */}
            <div className="mt-7 sm:mt-8">
              <a
                href={siteConfig.instructor.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#0033FF] hover:opacity-80 transition-opacity text-[17px] sm:text-[18.5px] lg:text-[19.5px] font-normal tracking-[-0.01em]"
              >
                <span className="underline underline-offset-[2px] decoration-[1px] decoration-[#0033FF]/80">
                  Go to Youtube channel
                </span>
                <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.75} />
              </a>
            </div>
          </div>

          {/* Right Column: Instructor Portrait Card */}
          <div className="p-6 sm:p-8 lg:p-9 xl:p-10 flex items-center justify-center">
            <div className="relative w-full max-w-[390px] lg:max-w-[440px] aspect-[4/4.4] bg-[#C3C3C3] rounded-[4px] overflow-hidden">
              <Image
                src="/instructor.png"
                alt={siteConfig.instructor.name}
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover object-[50%_55%] scale-[1.06] origin-[50%_16%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
