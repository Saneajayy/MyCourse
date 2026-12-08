'use client';

import React, { useEffect, useRef, useState } from 'react';

interface HighlightMetric {
  value: string;
  start: number;
  end: number;
  suffix: string;
  duration: number;
  desc: string;
  shaded?: boolean;
}

const HIGHLIGHTS: HighlightMetric[] = [
  {
    value: '50+ videos',
    start: 12,
    end: 50,
    suffix: '+ videos',
    duration: 1350,
    desc: 'Learn at your own pace, in Hindi, with clear examples from real plants.',
    shaded: false,
  },
  {
    value: '30+ hours',
    start: 8,
    end: 30,
    suffix: '+ hours',
    duration: 1350,
    desc: 'Of video you can pause, replay and watch whenever it suits your shift.',
    shaded: true,
  },
  {
    value: '7 modules',
    start: 1,
    end: 7,
    suffix: ' modules',
    duration: 1050,
    desc: 'Start from the basics and build up to troubleshooting, one step at a time.',
    shaded: false,
  },
  {
    value: '1000+',
    start: 420,
    end: 1000,
    suffix: '+',
    duration: 1500,
    desc: 'Technicians and engineers already learning on HydroBasics.',
    shaded: true,
  },
  {
    value: '25 years',
    start: 5,
    end: 25,
    suffix: ' years',
    duration: 1300,
    desc: 'Of plant experience behind every lesson, so you learn what really works.',
    shaded: false,
  },
  {
    value: '12 months',
    start: 2,
    end: 12,
    suffix: ' months',
    duration: 1150,
    desc: 'To finish at your own speed, and earn a certificate of completion.',
    shaded: true,
  },
];

const CELL_BORDERS = [
  'border-b sm:border-r lg:border-r border-black/25',
  'border-b lg:border-r border-black/25',
  'border-b sm:border-r lg:border-r-0 border-black/25',
  'border-b lg:border-b-0 lg:border-r border-black/25',
  'border-b sm:border-b-0 sm:border-r lg:border-r border-black/25',
  '',
];

function AnimatedMetricCard({ item, borderClass }: { item: HighlightMetric; borderClass: string }) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [displayValue, setDisplayValue] = useState(item.start);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || hasAnimatedRef.current) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      hasAnimatedRef.current = true;
      setDisplayValue(item.end);
      return;
    }

    let rafId: number | null = null;

    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      const startTime = performance.now();
      const delta = item.end - item.start;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / item.duration);
        // Smooth ease-out cubic deceleration into the final number
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextValue = Math.round(item.start + delta * eased);

        setDisplayValue(nextValue);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplayValue(item.end);
          rafId = null;
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          startAnimation();
          observer.disconnect();
        }
      },
      {
        threshold: 0.3,
        rootMargin: '0px 0px -30px 0px',
      },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [item.start, item.end, item.duration]);

  return (
    <div
      ref={cardRef}
      className={`px-6 py-5 sm:px-7 sm:py-6 lg:px-7 lg:py-7 flex flex-col justify-between text-left ${borderClass}`}
      style={
        item.shaded
          ? {
              background:
                'linear-gradient(180deg, #FFFFFF 0%, #F5F8FF 32%, #DCE9FF 72%, #B9D2FF 100%)',
            }
          : { backgroundColor: '#FFFFFF' }
      }
    >
      <div className="text-[#0A0A0A] text-[48px] sm:text-[52px] lg:text-[54px] xl:text-[62px] 2xl:text-[68px] font-normal tracking-[-0.03em] leading-[0.98] whitespace-nowrap tabular-nums">
        <span className="sr-only">{item.value}</span>
        <span aria-hidden="true">
          {displayValue}
          {item.suffix}
        </span>
      </div>
      <p className="mt-2 sm:mt-2.5 text-[#52525B] text-[12.5px] sm:text-[13.5px] lg:text-[14px] font-normal leading-[1.52] max-w-[290px]">
        {item.desc}
      </p>
    </div>
  );
}

export function HighlightsSection() {
  return (
    <section
      id="overview"
      className="relative w-full bg-white text-[#0A0A0A] font-geom border-b border-black/20 scroll-mt-24 select-none"
    >
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
        {/* Two-Line Editorial Section Heading */}
        <h2 className="text-[#0A0A0A] text-[30px] sm:text-[34px] lg:text-[38px] xl:text-[42px] font-medium leading-[1.18] tracking-[-0.02em] text-left">
          Practical hydraulic basics built on real plant work.
          <br className="hidden sm:block" /> explained in simple Hindi,{' '}
          <span className="text-[#6B7280]">step by step</span>.
        </h2>

        {/* 3x2 Checkerboard Trust Metrics Grid */}
        <div className="mt-8 sm:mt-10 lg:mt-12 w-full rounded-[4px] border border-black/30 overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => (
            <AnimatedMetricCard
              key={item.value}
              item={item}
              borderClass={CELL_BORDERS[idx] ?? ''}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
