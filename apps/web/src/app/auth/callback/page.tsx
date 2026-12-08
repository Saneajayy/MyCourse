'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../../../context/auth-context';
import { setAccessToken } from '../../../lib/api-client';
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

function CallbackLoadingState() {
  return (
    <div className="w-full max-w-[420px] text-center space-y-4">
      <Loader2 className="w-7 h-7 animate-spin text-white mx-auto" aria-hidden="true" />
      <div className="space-y-1.5">
        <h1 className="text-[24px] sm:text-[28px] font-medium text-white tracking-[-0.025em] leading-[1.15]">
          Signing in with Google.
        </h1>
        <p className="text-[14px] text-[#A1A1AA] leading-relaxed">
          Just a moment while we complete your session.
        </p>
      </div>
    </div>
  );
}

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get('token');
    const errorParam = searchParams.get('error');

    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      return;
    }

    if (!token) {
      setError('Missing authentication token. Please try signing in again.');
      return;
    }

    let isMounted = true;

    async function completeAuth() {
      try {
        setAccessToken(token!);
        const currentUser = await refreshUser();

        if (!isMounted) return;

        if (currentUser?.role === 'ADMIN') {
          router.replace('/admin');
        } else {
          router.replace('/dashboard');
        }
      } catch (err: unknown) {
        if (!isMounted) return;
        console.error('Google auth callback completion error:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to complete sign-in with Google. Please try again.',
        );
      }
    }

    completeAuth();

    return () => {
      isMounted = false;
    };
  }, [searchParams, router, refreshUser]);

  if (error) {
    return (
      <div className="w-full max-w-[420px] text-center space-y-5">
        <div className="w-11 h-11 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 mx-auto flex items-center justify-center">
          <AlertCircle className="w-5 h-5 stroke-[2]" />
        </div>
        <div className="space-y-2">
          <h1 className="text-[28px] sm:text-[32px] font-medium text-white tracking-[-0.025em] leading-[1.12]">
            Authentication failed.
          </h1>
          <p className="text-[14px] text-[#A1A1AA] leading-relaxed">{error}</p>
        </div>
        <div className="pt-1">
          <Link
            href="/login"
            className="w-full h-11 rounded-[5px] bg-white hover:bg-neutral-200 active:bg-neutral-300 text-[#0A0A0A] font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Return to sign in</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    );
  }

  return <CallbackLoadingState />;
}

export default function AuthCallbackPage() {
  return (
    <div className="min-h-screen w-full bg-[#18181B] text-white font-reddit selection:bg-white/15 selection:text-white grid grid-cols-1 lg:grid-cols-2">
      {/* Left Split Panel (Desktop): Full-Bleed Fractal Glass with White Logo Top-Left */}
      <div className="hidden lg:flex lg:flex-col relative overflow-hidden border-r border-white/15 p-10 xl:p-14 select-none">
        <Image
          src="/fractal-glass-5.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />

        {/* Subtle Top Gradient for Crisp White Logo Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent"
        />

        {/* Top-Left White Brand Logo in Reddit Sans */}
        <div className="relative z-10">
          <Link
            href="/"
            className="font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.92] text-white hover:opacity-85 transition-opacity"
            aria-label="HYDRO BASICS Home"
          >
            <span className="font-reddit font-extrabold text-[20px] xl:text-[22px] tracking-[0.01em] uppercase leading-[0.92]">
              HYDRO
            </span>
            <span className="font-reddit font-extrabold text-[20px] xl:text-[22px] tracking-[0.01em] uppercase leading-[0.92]">
              BASICS
            </span>
          </Link>
        </div>
      </div>

      {/* Right Split Panel: Charcoal Dark OAuth Callback State */}
      <div className="min-h-screen flex flex-col bg-[#18181B] font-reddit">
        {/* Top Navigation Row (Mobile Logo + Back to Sign In) */}
        <div className="px-6 py-5 sm:px-10 sm:py-6 flex items-center justify-between select-none">
          <Link
            href="/"
            className="lg:hidden font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.92] text-white hover:opacity-85 transition-opacity"
            aria-label="HYDRO BASICS Home"
          >
            <span className="font-reddit font-extrabold text-[18px] tracking-[0.01em] uppercase leading-[0.92]">
              HYDRO
            </span>
            <span className="font-reddit font-extrabold text-[18px] tracking-[0.01em] uppercase leading-[0.92]">
              BASICS
            </span>
          </Link>

          <Link
            href="/login"
            className="uppercase inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] tracking-[0.05em] text-[#A1A1AA] hover:text-white transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Back to sign in</span>
          </Link>
        </div>

        {/* Centered Callback Status Container */}
        <div className="flex-1 px-6 pb-12 sm:px-10 lg:px-14 xl:px-16 flex items-center justify-center">
          <Suspense fallback={<CallbackLoadingState />}>
            <AuthCallbackContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
