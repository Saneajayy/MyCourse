'use client';

import React from 'react';
import Image from 'next/image';

interface Review {
  id: string;
  name: string;
  role: string;
  content: string;
}

const COLUMN_1_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    name: 'Amit Sharma',
    role: 'Plant Engineer',
    content:
      '“Pump and cylinder sizing was always a guess for me. The formulas are simple, and the examples come from real plant work. Last month I sized a new power pack myself, and it worked correctly on the first try.”',
  },
  {
    id: 'rev-4',
    name: 'Rajesh Verma',
    role: 'Hydraulic Maintenance Lead',
    content:
      '“The proportional valve lessons alone paid back the course fee. Tuning amplifier cards and ramp times used to need outside vendors. Now our shift handles valve setup and calibration in house within thirty minutes.”',
  },
  {
    id: 'rev-7',
    name: 'Deepak Singh',
    role: 'Senior Mechanical Engineer',
    content:
      '“Cylinder buckling, regenerative speed and synchronous motion are rarely taught with plant reality. I used these exact formulas on our shearing line, and dual cylinder movement now stays rock steady under full load.”',
  },
  {
    id: 'rev-10',
    name: 'Pradeep Kumar',
    role: 'Maintenance Executive',
    content:
      '“Hydro-pneumatic accumulators always felt risky due to high nitrogen pressure. The step-by-step guide on pre-charge checks and bladder service helped us audit our press bay and cut out harsh line shock waves.”',
  },
];

const COLUMN_2_REVIEWS: Review[] = [
  {
    id: 'rev-2',
    name: 'Harish Chandra',
    role: 'Maintenance Technician',
    content:
      '“Hydraulic schematics always confused me on press machines. After the circuit lessons, every symbol and pilot line clicked. Last week I traced a pressure drop to a stuck check valve in twenty minutes myself.”',
  },
  {
    id: 'rev-5',
    name: 'Vikas Patel',
    role: 'Service Engineer, Heavy Equipment',
    content:
      '“What makes this training stand out is zero textbook fluff. Every diagram, cutaway and calculation comes straight from real plant years. From pump cavitation checks to sequence valves, every lesson is practical.”',
  },
  {
    id: 'rev-8',
    name: 'Arvind Nair',
    role: 'Shift Incharge, Extrusion Plant',
    content:
      '“Our extrusion lines run European machines with dense DIN schematics. Tracing cartridge valves used to hold up whole shifts. After this course, our team reads multi-page circuits clearly and cuts downtime fast.”',
  },
  {
    id: 'rev-11',
    name: 'Rohit Chauhan',
    role: 'Automation & Hydraulics Engineer',
    content:
      '“The breakdown of directional valve spools, tandem centers and backpressure cleared up years of doubt. I applied those basics to our indexing table circuit, lowered pressure drop and improved cycle time nicely.”',
  },
];

const COLUMN_3_REVIEWS: Review[] = [
  {
    id: 'rev-3',
    name: 'Sandeep Yadav',
    role: 'Production Supervisor',
    content:
      '“Our press oil kept overheating and tripping every shift. We replaced coolers twice without finding the real fault. Using Sir’s steps, I caught a relief valve dumping oil and solved the overheating for good.”',
  },
  {
    id: 'rev-6',
    name: 'Manoj Kulkarni',
    role: 'Quality & Reliability Engineer',
    content:
      '“We used to treat hydraulic filtration as a minor chore and just top up tanks. The clear lesson on ISO cleanliness codes changed our routine. After fixing our filter plan, spool sticking and seal leaks dropped.”',
  },
  {
    id: 'rev-9',
    name: 'Kuldeep Bishnoi',
    role: 'Hydraulics Technician',
    content:
      '“Telling pump cavitation apart from aeration was always guesswork on our floor. The simple checklist on suction lines and breathers helped me spot an inlet flange air leak and stop severe pump vibration fast.”',
  },
  {
    id: 'rev-12',
    name: 'Ankit Mishra',
    role: 'Industrial Automation Specialist',
    content:
      '“The real strength of this course is how Hira Lal Sir speaks the language of the shop floor. He explains the exact reason behind every valve setting, bridging mechanical troubleshooting and fluid power cleanly.”',
  },
];

const ALL_REVIEWS: Review[] = [...COLUMN_1_REVIEWS, ...COLUMN_2_REVIEWS, ...COLUMN_3_REVIEWS];

function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="pb-3.5 sm:pb-4">
      <article className="bg-white rounded-[3px] flex flex-col justify-between overflow-hidden text-left">
        {/* Quote Body */}
        <div className="p-5 sm:p-6 lg:p-7 flex-1">
          <p className="text-[#18181B] italic font-normal text-[13.5px] sm:text-[14.5px] lg:text-[15px] leading-[1.55] tracking-[-0.005em] text-justify [text-align-last:left] [text-justify:inter-word]">
            {review.content}
          </p>
        </div>

        {/* Hairline Divider & Reviewer Info */}
        <div className="border-t border-black/15 px-5 py-3.5 sm:px-6 sm:py-4 lg:px-7 lg:py-4">
          <div className="text-[#52525B] text-[14px] sm:text-[15px] font-normal leading-snug">
            {review.name}
          </div>
          <div className="mt-0.5 text-[#71717A] text-[12px] sm:text-[12.5px] font-normal leading-snug">
            {review.role}
          </div>
        </div>
      </article>
    </div>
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

        {/* Fractal Glass Framed Continuous Vertical Auto-Scrolling Reviews */}
        <div className="mt-8 sm:mt-10 lg:mt-12 relative w-full h-[520px] sm:h-[470px] md:h-[500px] bg-white rounded-[4px] overflow-hidden p-3.5 sm:p-4 md:p-[18px]">
          <Image
            src="/fractal-glass-5.jpg"
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 1280px"
            className="object-cover opacity-75"
          />

          {/* Crisp Clipped Inner Viewport */}
          <div className="relative z-10 h-full w-full overflow-hidden rounded-[3px]">
            {/* Desktop / Tablet (md+): 3 Alternating Vertical Columns (UP / DOWN / UP) */}
            <div className="hidden md:grid md:grid-cols-3 gap-4 h-full">
              {/* Column 1: Scrolls UP */}
              <div className="h-full overflow-hidden">
                <div className="animate-reviews-up flex flex-col">
                  {[...COLUMN_1_REVIEWS, ...COLUMN_1_REVIEWS].map((review, i) => (
                    <ReviewCard key={`c1-${review.id}-${i}`} review={review} />
                  ))}
                </div>
              </div>

              {/* Column 2: Scrolls DOWN */}
              <div className="h-full overflow-hidden">
                <div className="animate-reviews-down flex flex-col">
                  {[...COLUMN_2_REVIEWS, ...COLUMN_2_REVIEWS].map((review, i) => (
                    <ReviewCard key={`c2-${review.id}-${i}`} review={review} />
                  ))}
                </div>
              </div>

              {/* Column 3: Scrolls UP */}
              <div className="h-full overflow-hidden">
                <div className="animate-reviews-up-alt flex flex-col">
                  {[...COLUMN_3_REVIEWS, ...COLUMN_3_REVIEWS].map((review, i) => (
                    <ReviewCard key={`c3-${review.id}-${i}`} review={review} />
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile (< md): Single Vertical Auto-Scroll Column showing 2 cards at once */}
            <div className="md:hidden h-full overflow-hidden">
              <div className="animate-reviews-mobile flex flex-col">
                {[...ALL_REVIEWS, ...ALL_REVIEWS].map((review, i) => (
                  <ReviewCard key={`mob-${review.id}-${i}`} review={review} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
