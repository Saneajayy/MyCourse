'use client';

import React from 'react';
import Image from 'next/image';

interface CertificateFeature {
  title: string;
  desc: string;
}

const CERTIFICATE_FEATURES: CertificateFeature[] = [
  {
    title: 'Unique certificate number.',
    desc: 'Every certificate has its own ID.',
  },
  {
    title: 'Scan to verify.',
    desc: "The QR code that confirms it's real.",
  },
  {
    title: 'Download as PDF.',
    desc: 'Save it, print it or share it anytime.',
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
      className="text-[#52525B] shrink-0 mt-1.5"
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

export function CertificateSection() {
  return (
    <section
      id="certificate"
      className="relative w-full bg-white text-[#0A0A0A] font-geom border-b border-black/20 scroll-mt-24 select-none"
    >
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left Half on Desktop (Bottom on Mobile): Full-Bleed Fractal Glass Backdrop with 3 Stacked White Feature Cards */}
          <div className="order-2 lg:order-1 relative overflow-hidden bg-white p-6 sm:p-8 lg:p-10 xl:p-12 lg:border-r border-black/20 flex flex-col justify-center">
            <Image
              src="/fractal-glass-5.jpg"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 680px"
              className="object-cover opacity-75"
            />

            <div className="relative z-10 w-full flex flex-col gap-4 sm:gap-5">
              {CERTIFICATE_FEATURES.map((item) => (
                <div
                  key={item.title}
                  className="w-full bg-white rounded-[4px] px-5 py-4 sm:px-6 sm:py-5 shadow-[0_2px_12px_rgba(0,0,0,0.08)] flex items-start gap-3.5 text-left"
                >
                  <MicroDotGridIcon />
                  <div className="flex flex-col">
                    <h3 className="text-[#0A0A0A] text-[17px] sm:text-[18.5px] lg:text-[20px] font-medium tracking-[-0.015em] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[#6B7280] text-[12.5px] sm:text-[13.5px] lg:text-[14px] font-normal leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Half on Desktop (Top on Mobile): Editorial Statement with Optical Geom Italic Continuation */}
          <div className="order-1 lg:order-2 px-6 py-12 sm:px-10 sm:py-14 lg:px-14 xl:px-16 lg:py-16 border-b lg:border-b-0 border-black/20 flex items-center justify-center lg:justify-start">
            <h2 className="max-w-[500px] text-[28px] sm:text-[34px] lg:text-[36px] xl:text-[40px] leading-[1.18] tracking-[-0.02em] text-left">
              <span className="block text-[#0A0A0A] font-medium">
                Your hydraulic skills deserve proof. Complete every lesson and download your
                certificate.
              </span>
              <span className="block text-[#71717A] italic font-normal mt-1">
                Add it to your resume, share it on LinkedIn or show it at work.
              </span>
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
