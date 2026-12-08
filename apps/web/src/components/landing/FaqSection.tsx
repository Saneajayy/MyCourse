'use client';

import React, { useState } from 'react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'Who is this course designed for ?',
    answer:
      'This course is specifically built for mechanical engineers, maintenance managers, plant technicians, diploma holders, and automation specialists working with industrial hydraulic machinery, presses, injection molding machines, HPUs, and mobile systems.',
  },
  {
    question: 'How do I get access to the course content?',
    answer:
      'Your enrollment provides 1 full year (365 days) of continuous, on-demand streaming access to all video lessons, circuit schematics, calculation tools, and future updates. Optional discounted renewals are available at year-end.',
  },
  {
    question: 'Can I watch on my mobile phone ?',
    answer:
      'Yes. The video player uses adaptive HLS streaming designed to work seamlessly on 4G/5G mobile connections, tablets, and desktop computers. You can pause on mobile and resume playback seamlessly on your PC.',
  },
  {
    question: 'Do I get GST invoice for company reimbursement ?',
    answer:
      'Yes! Immediately after checkout completes, a compliant GST tax invoice PDF is generated with your business details, order number, and GSTIN. You can download it directly from your dashboard.',
  },
  {
    question: 'What if another device logs into my account ?',
    answer:
      'For security and anti-piracy protection, single-student concurrent streaming is enforced. If playback begins on another device, you receive a clear prompt and can easily resume with one click.',
  },
];

function SolidCaretIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      width="10"
      height="7"
      viewBox="0 0 10 7"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`text-[#52525B] shrink-0 transition-transform duration-200 ${
        isOpen ? 'rotate-180' : 'rotate-0'
      }`}
    >
      <path d="M5 7L0.669873 0.25L9.33013 0.25L5 7Z" fill="currentColor" />
    </svg>
  );
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleIndex = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faqs"
      className="relative w-full bg-white text-[#0A0A0A] font-geom border-b border-black/20 scroll-mt-24 select-none"
    >
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20">
        {/* Heading Area */}
        <div className="px-6 pt-12 pb-6 sm:px-10 sm:pt-14 sm:pb-7 lg:px-12 lg:pt-16 lg:pb-8 text-left">
          <h2 className="text-[#0A0A0A] text-[30px] sm:text-[34px] lg:text-[38px] xl:text-[42px] font-medium leading-[1.1] tracking-[-0.02em]">
            FAQs.
          </h2>
        </div>

        {/* Full-Width Hairline Accordion Rows */}
        <div className="border-t border-b border-black/25 divide-y divide-black/25">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question} className="w-full">
                <button
                  type="button"
                  onClick={() => toggleIndex(idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 sm:px-10 sm:py-5 lg:px-12 lg:py-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-50/80 transition-colors cursor-pointer"
                >
                  <span className="text-[#0A0A0A] text-[15px] sm:text-[17px] lg:text-[18.5px] font-normal tracking-[-0.01em] leading-snug">
                    {faq.question}
                  </span>
                  <SolidCaretIcon isOpen={isOpen} />
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-6 pb-5 sm:px-10 sm:pb-6 lg:px-12 lg:pb-6 pt-0.5 text-left">
                      <p className="text-[#52525B] text-[13.5px] sm:text-[15px] lg:text-[15.5px] font-normal leading-[1.65] max-w-3xl">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Architectural White Buffer Below Accordion */}
        <div className="h-12 sm:h-16 lg:h-20" aria-hidden="true" />
      </div>
    </section>
  );
}
