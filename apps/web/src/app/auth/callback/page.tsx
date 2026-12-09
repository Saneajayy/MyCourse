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
    <div className="w-full max-w-[440px]">
      <div className="text-center mb-7">
        <h1 className="text-[28px] sm:text-[34px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
          Logging in
        </h1>
        <p className="mt-1.5 text-[14.5px] text-[#52525B] font-normal leading-relaxed">
          Completing your Google sign-in.
        </p>
      </div>

      <div className="w-full bg-white border-[0.5px] border-black/25 rounded-[4px] p-8 text-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#0A0A0A] mx-auto" aria-hidden="true" />
        <p className="text-[14px] text-[#52525B]">Just a moment while we open your account</p>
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
      setError('Missing authentication token. Please try logging in again.');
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
      <div className="w-full max-w-[440px]">
        <div className="text-center mb-7">
          <h1 className="text-[28px] sm:text-[34px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
            Authentication Failed
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[#52525B] font-normal leading-relaxed">{error}</p>
        </div>

        <div className="w-full bg-white border-[0.5px] border-black/25 rounded-[4px] p-6 sm:p-8 text-center space-y-5">
          <div className="w-11 h-11 rounded-full bg-red-50 border border-red-200 text-red-600 mx-auto flex items-center justify-center">
            <AlertCircle className="w-5 h-5 stroke-[2]" />
          </div>
          <Link
            href="/login"
            className="w-full h-11 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Return to log in</span>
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
    <div className="min-h-[100dvh] w-full bg-white text-[#0A0A0A] font-geom selection:bg-black/10 selection:text-[#0A0A0A] grid grid-cols-1 lg:grid-cols-2">
      {/* Left Split Panel (Desktop): Full-Bleed Fractal Glass with White Logo Top-Left */}
      <div className="hidden lg:flex lg:flex-col relative overflow-hidden border-r-[0.5px] border-black/25 p-6 xl:p-7 select-none">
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
            className="font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.9] text-white hover:opacity-85 transition-opacity"
            aria-label="HYDRO BASICS Home"
          >
            <span className="font-reddit font-extrabold text-[26px] xl:text-[30px] tracking-[0.01em] uppercase leading-[0.9]">
              HYDRO
            </span>
            <span className="font-reddit font-extrabold text-[26px] xl:text-[30px] tracking-[0.01em] uppercase leading-[0.9]">
              BASICS
            </span>
          </Link>
        </div>
      </div>

      {/* Right Split Panel: Crisp White OAuth Callback State */}
      <div className="min-h-[100dvh] flex flex-col bg-white font-geom">
        {/* Top Navigation Row (Mobile Logo + Back to Log In) */}
        <div className="px-5 py-4 sm:px-8 sm:py-5 flex items-center justify-between select-none">
          <Link
            href="/"
            className="lg:hidden font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.9] text-[#0033FF] hover:opacity-90 transition-opacity"
            aria-label="HYDRO BASICS Home"
          >
            <span className="font-reddit font-extrabold text-[21px] tracking-[0.01em] uppercase leading-[0.9]">
              HYDRO
            </span>
            <span className="font-reddit font-extrabold text-[21px] tracking-[0.01em] uppercase leading-[0.9]">
              BASICS
            </span>
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52525B] hover:text-[#0033FF] transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Back to log in</span>
          </Link>
        </div>

        {/* Centered Callback Status Container */}
        <div className="flex-1 px-6 pb-8 sm:px-10 sm:pb-12 lg:px-14 xl:px-16 flex items-center justify-center">
          <Suspense fallback={<CallbackLoadingState />}>
            <AuthCallbackContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
