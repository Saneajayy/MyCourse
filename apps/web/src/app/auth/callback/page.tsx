'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../../../context/auth-context';
import { setAccessToken } from '../../../lib/api-client';
import { AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';

function DashboardSkeleton() {
  return (
    <div className="fixed inset-0 w-full h-[100dvh] max-h-[100dvh] bg-[#F4F4F5] text-[#0A0A0A] p-2 sm:p-2.5 overflow-hidden font-geom select-none z-10 flex">
      <div className="w-full h-full bg-white rounded-xl overflow-hidden flex flex-col md:flex-row">
        {/* Left Sidebar Skeleton */}
        <aside className="w-full shrink-0 md:flex-none md:w-60 lg:w-64 md:h-full md:shrink-0 bg-white border-b md:border-b-0 md:border-r border-black/15 flex flex-col overflow-hidden font-satoshi">
          <div>
            {/* Logo Header */}
            <div className="px-4 py-3.5 flex items-center justify-between shrink-0">
              <div className="font-reddit flex flex-col -space-y-0.5 leading-[0.92] text-[#0033FF] select-none">
                <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.01em] uppercase">
                  HYDRO
                </span>
                <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.01em] uppercase">
                  BASICS
                </span>
              </div>
              <span className="text-[12px] text-[#71717A]">Home</span>
            </div>

            <div className="border-b border-black/15 w-full shrink-0" />

            {/* Navigation Items Skeleton */}
            <div className="hidden md:block p-2.5 space-y-1.5 animate-pulse">
              <div className="px-3 pb-1 text-[14px] font-normal text-[#3F3F46]">Main</div>
              <div className="h-9 w-full bg-black/[0.06] rounded-[6px] flex items-center px-3 gap-2.5">
                <div className="w-3.5 h-3.5 bg-black/10 rounded" />
                <div className="h-3.5 w-20 bg-black/10 rounded" />
              </div>
              <div className="h-9 w-full bg-black/[0.03] rounded-[6px] flex items-center px-3 gap-2.5">
                <div className="w-3.5 h-3.5 bg-black/[0.06] rounded" />
                <div className="h-3.5 w-24 bg-black/[0.06] rounded" />
              </div>

              <div className="pt-4 px-3 pb-1 text-[14px] font-normal text-[#3F3F46]">Tools</div>
              <div className="h-9 w-full bg-black/[0.03] rounded-[6px] flex items-center px-3 gap-2.5">
                <div className="w-3.5 h-3.5 bg-black/[0.06] rounded" />
                <div className="h-3.5 w-28 bg-black/[0.06] rounded" />
              </div>
              <div className="h-9 w-full bg-black/[0.03] rounded-[6px] flex items-center px-3 gap-2.5">
                <div className="w-3.5 h-3.5 bg-black/[0.06] rounded" />
                <div className="h-3.5 w-20 bg-black/[0.06] rounded" />
              </div>
            </div>
          </div>
        </aside>

        {/* Right Workspace Skeleton */}
        <main className="w-full flex-1 min-h-0 md:h-full md:min-w-0 bg-white flex flex-col overflow-hidden relative">
          <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8 md:px-9 md:pt-7 md:pb-9 space-y-6">
            {/* Greeting Header Skeleton */}
            <div className="space-y-2 animate-pulse">
              <div className="h-6 w-44 bg-black/[0.08] rounded-md" />
              <div className="h-3.5 w-60 bg-black/[0.05] rounded-md" />
            </div>

            {/* Course Card Skeleton */}
            <div className="relative w-full md:w-fit max-w-full bg-white border border-black/15 rounded-[6px] p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 animate-pulse select-none">
              <div className="hidden md:block absolute top-5 right-5 h-5 w-16 bg-black/[0.06] rounded-md shrink-0" />
              <div className="w-full aspect-square md:w-[135px] md:h-[135px] bg-black/[0.06] border border-black/10 rounded-[4px] shrink-0 self-start" />

              <div className="w-full md:w-[530px] max-w-full flex-1 flex flex-col justify-start gap-3.5 min-w-0">
                <div>
                  <div className="flex items-start justify-between gap-3 md:pr-20">
                    <div className="h-6 w-44 sm:w-52 bg-black/[0.08] rounded-md" />
                    <div className="md:hidden h-5 w-16 bg-black/[0.06] rounded-md shrink-0" />
                  </div>
                  <div className="h-4 w-full bg-black/[0.05] rounded-md mt-1.5 sm:mt-2" />
                </div>

                <div className="flex flex-col gap-3">
                  <div className="w-full flex items-center gap-2">
                    <div className="h-3 w-7 bg-black/[0.06] rounded shrink-0" />
                    <div className="flex-1 h-1 sm:h-1.5 bg-black/[0.06] rounded-full" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <div className="h-9 sm:h-10 w-36 bg-black/10 rounded-[5px]" />
                    <div className="h-9 sm:h-10 w-32 bg-black/[0.04] border border-black/10 rounded-[5px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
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
      <div className="min-h-[100dvh] w-full bg-white text-[#0A0A0A] font-geom selection:bg-black/10 selection:text-[#0A0A0A] grid grid-cols-1 lg:grid-cols-2">
        {/* Left Split Panel (Desktop): Full-Bleed Fractal Glass with White Logo Top-Left */}
        <div className="hidden lg:flex lg:flex-col relative overflow-hidden border-r border-black/15 p-6 xl:p-7 select-none">
          <Image
            src="/fractal-glass-5.jpg"
            alt=""
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent"
          />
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

        {/* Right Split Panel: Crisp White Error Box */}
        <div className="min-h-[100dvh] flex flex-col bg-white font-geom">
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

          <div className="flex-1 px-6 pb-8 sm:px-10 sm:pb-12 lg:px-14 xl:px-16 flex items-center justify-center">
            <div className="w-full max-w-[440px]">
              <div className="text-center mb-7">
                <h1 className="text-[28px] sm:text-[34px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
                  Authentication Failed
                </h1>
                <p className="mt-1.5 text-[14.5px] text-[#52525B] font-normal leading-relaxed">
                  {error}
                </p>
              </div>

              <div className="w-full bg-white border border-black/15 rounded-[4px] p-6 sm:p-8 text-center space-y-5">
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
          </div>
        </div>
      </div>
    );
  }

  return <DashboardSkeleton />;
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AuthCallbackContent />
    </Suspense>
  );
}
