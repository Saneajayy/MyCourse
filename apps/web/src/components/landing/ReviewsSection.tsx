'use client';

import React from 'react';
import Image from 'next/image';

interface Review {
  id: string;
  name: string;
  role: string;
  content: string;
}

const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    name: 'Amit Sharma',
    role: 'Plant Engineer',
    content:
      '“Pump and cylinder sizing was always a guess for me. The formulas are simple, and the examples come from real plant work. Last month I sized a new power pack myself, and it worked correctly on the first try.”',
  },
  {
    id: 'rev-2',
    name: 'Harish Chandra',
    role: 'Maintenance Technician',
    content:
      '“Hydraulic schematics always confused me on press machines. After the circuit lessons, every symbol and pilot line clicked. Last week I traced a pressure drop to a stuck check valve in twenty minutes myself.”',
  },
  {
    id: 'rev-3',
    name: 'Sandeep Yadav',
    role: 'Production Supervisor',
    content:
      '“Our press oil kept overheating and tripping every shift. We replaced coolers twice without finding the real fault. Using Sir’s steps, I caught a relief valve dumping oil and solved the overheating for good.”',
  },
];

function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="bg-white flex flex-col justify-between text-left">
      {/* Quote Body */}
      <div className="p-6 sm:p-7 flex-1">
        <p className="text-[#18181B] font-normal text-[14.5px] sm:text-[15px] leading-[1.65] tracking-[-0.005em]">
          {review.content}
        </p>
      </div>

      {/* Hairline Divider & Reviewer Info */}
      <div className="border-t border-black/15 bg-white px-6 py-4 sm:px-7">
        <div className="text-[#0A0A0A] text-[14.5px] sm:text-[15px] font-medium leading-snug">
          {review.name}
        </div>
        <div className="mt-0.5 text-[#71717A] text-[12.5px] font-normal leading-snug">
          {review.role}
        </div>
      </div>
    </article>
  );
}

export function ReviewsSection() {
  return (
    <section
      id="reviews"
      className="relative w-full bg-white text-[#0A0A0A] font-geom border-b border-black/20 scroll-mt-24 select-none"
    >
      <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
        {/* Two-Line Editorial Section Heading */}
        <h2 className="text-[30px] sm:text-[34px] lg:text-[38px] xl:text-[42px] font-medium leading-[1.16] tracking-[-0.02em] text-left">
          <span className="block text-[#0A0A0A]">Hear from technicians and engineers</span>
          <span className="block text-[#71717A]">who learned with us.</span>
        </h2>

        {/* Fractal Glass Framed Joined 3-Block Row */}
        <div className="mt-8 sm:mt-10 lg:mt-12 relative w-full bg-white rounded-[4px] overflow-hidden p-3.5 sm:p-4 md:p-[18px]">
          <Image
            src="/fractal-glass-5.jpg"
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 1280px"
            className="object-cover opacity-75"
          />

          <div className="relative z-10 w-full bg-white rounded-[3px] overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/20">
            {REVIEWS.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
