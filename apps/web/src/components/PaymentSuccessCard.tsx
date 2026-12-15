'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check, X } from 'lucide-react';

export interface PaymentSuccessData {
  orderId: string;
  orderNumber?: string;
  transactionId?: string;
  invoiceId?: string;
  invoiceDbId?: string;
  courseTitle: string;
  courseSlug: string;
  validityDays?: number;
  amountPaise: number;
  studentName?: string;
  studentEmail?: string;
  paymentMethod?: string;
  paymentTime?: string | Date;
}

interface PaymentSuccessCardProps {
  data: PaymentSuccessData;
  onDownloadInvoice?: (e: React.MouseEvent) => void;
  downloadingInvoice?: boolean;
  onClose?: () => void;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  vRotation: number;
  flutterSpeed: number;
  opacity: number;
  life: number;
  maxLife: number;
  shape: 'rect' | 'circle' | 'sparkle';
}

const CONFETTI_COLORS = [
  '#FFFFFF',
  '#D4FF00', // brand lime accent
  '#34D399', // emerald
  '#60A5FA', // sky blue
  '#FBBF24', // amber
  '#A78BFA', // purple
];

function createBurstParticles(cx: number, cy: number, count = 26): ConfettiParticle[] {
  const particles: ConfettiParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 1.9 + Math.random() * 3.1;
    const shapes: ('rect' | 'circle' | 'sparkle')[] = ['rect', 'circle', 'sparkle'];
    const chosenShape = shapes[Math.floor(Math.random() * shapes.length)] || 'rect';
    const chosenColor =
      CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)] || '#FFFFFF';

    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      width: chosenShape === 'rect' ? 4.5 + Math.random() * 4 : 3.5 + Math.random() * 2.5,
      height: chosenShape === 'rect' ? 7 + Math.random() * 5 : 3.5 + Math.random() * 2.5,
      color: chosenColor,
      rotation: Math.random() * Math.PI * 2,
      vRotation: (Math.random() - 0.5) * 0.24,
      flutterSpeed: 0.05 + Math.random() * 0.08,
      opacity: 1,
      life: 0,
      maxLife: 55 + Math.random() * 35,
      shape: chosenShape,
    });
  }
  return particles;
}

function ConfettiBurst() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let particles: ConfettiParticle[] = [];

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const w = canvas.clientWidth || 440;
    const h = canvas.clientHeight || 168;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const burst = (count: number) => {
      particles.push(...createBurstParticles(w / 2, 50, count));
    };

    burst(26);
    const followUpTimer = setTimeout(() => burst(16), 450);

    const render = () => {
      ctx.clearRect(0, 0, w, h);

      particles = particles.filter((p) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy += 0.08;
        p.rotation += p.vRotation;

        const progress = p.life / p.maxLife;
        if (progress > 0.6) {
          p.opacity = Math.max(0, 1 - (progress - 0.6) / 0.4);
        }

        if (p.opacity <= 0 || p.y > h + 12 || p.x < -12 || p.x > w + 12) {
          return false;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(Math.cos(p.life * p.flutterSpeed), 1);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.height / 2);
          ctx.lineTo(p.width / 4, -p.height / 4);
          ctx.lineTo(p.width / 2, 0);
          ctx.lineTo(p.width / 4, p.height / 4);
          ctx.lineTo(0, p.height / 2);
          ctx.lineTo(-p.width / 4, p.height / 4);
          ctx.lineTo(-p.width / 2, 0);
          ctx.lineTo(-p.width / 4, -p.height / 4);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        return true;
      });

      if (particles.length > 0) {
        animId = requestAnimationFrame(render);
      } else {
        animId = 0;
      }
    };

    const startLoop = () => {
      if (!animId) {
        animId = requestAnimationFrame(render);
      }
    };

    startLoop();
    const restartTimer = setTimeout(startLoop, 460);

    return () => {
      clearTimeout(followUpTimer);
      clearTimeout(restartTimer);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
      aria-hidden="true"
    />
  );
}

export function PaymentSuccessCard({
  data,
  onDownloadInvoice,
  downloadingInvoice = false,
  onClose,
}: PaymentSuccessCardProps) {
  const amountRupees = (data.amountPaise || 0) / 100;
  const formattedAmount =
    amountRupees % 1 === 0
      ? amountRupees.toLocaleString('en-IN')
      : amountRupees.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

  const displayCourse =
    data.courseTitle === 'Industrial Hydraulic Systems & Circuit Design'
      ? 'Hydraulic System Basics'
      : data.courseTitle || 'Hydraulic System Basics';

  const validityLabel =
    !data.validityDays || data.validityDays === 365
      ? '12 Months Access'
      : `${data.validityDays} Days Access`;

  return (
    <div className="relative overflow-hidden w-full max-w-[420px] sm:max-w-[440px] mx-auto bg-white border border-black/15 rounded-[6px] select-none font-geom text-left shadow-2xl">
      {/* 1. Top Fractal-Glass Header Band */}
      <div className="relative px-6 pt-7 pb-6 text-center overflow-hidden border-b border-black/15">
        <Image
          src="/fractal-glass-5.jpg"
          alt=""
          fill
          priority
          sizes="440px"
          className="object-cover object-center select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/35"
        />

        <ConfettiBurst />

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-3.5 right-3.5 text-white/75 hover:text-white transition-colors cursor-pointer p-1 z-20 focus:outline-none"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        )}

        <div className="relative z-20 flex flex-col items-center space-y-2.5">
          <div className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/40 backdrop-blur-sm text-emerald-300 flex items-center justify-center shrink-0">
            <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <h2 className="text-[22px] sm:text-[24px] font-medium text-white tracking-[-0.02em] leading-tight">
              Payment successful
            </h2>
            <p className="text-[13px] text-white/80 font-normal">
              Your course access has been activated.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Crisp White Receipt Body */}
      <div className="p-5 sm:p-6 space-y-5 bg-white text-[#0A0A0A]">
        {/* Hairline Course & Price Summary */}
        <div className="border-y border-black/15 py-3.5 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-0.5">
            <span className="font-medium text-[#0A0A0A] text-[15px] sm:text-[16px] tracking-[-0.015em] block truncate">
              {displayCourse}
            </span>
            <span className="text-[12.5px] text-[#52525B] font-normal block">{validityLabel}</span>
          </div>

          <div className="shrink-0 text-right space-y-0.5">
            <span className="text-[24px] sm:text-[26px] font-semibold text-[#0A0A0A] tabular-nums tracking-[-0.025em] leading-none block">
              ₹{formattedAmount}
            </span>
            <span className="text-[11px] text-[#71717A] font-normal block">
              Incl. all taxes &amp; GST
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <Link
            href={`/learn/${data.courseSlug || 'hydraulic-system-basics'}`}
            className="w-full h-11 bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[14px] rounded-[5px] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Start Learning</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          </Link>

          {onDownloadInvoice && (
            <button
              type="button"
              onClick={onDownloadInvoice}
              disabled={downloadingInvoice}
              className="w-full h-11 border border-black/15 hover:border-black/35 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#0A0A0A] font-medium text-[14px] rounded-[5px] transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5 text-center"
            >
              <span>{downloadingInvoice ? 'Downloading Receipt...' : 'Download Receipt'}</span>
              {!downloadingInvoice && (
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
