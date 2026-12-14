'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { useToast, ToastTab } from '../../components/ui';
import { siteConfig } from '../../config/site';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';

const INPUT_CLASS =
  'w-full h-11 px-3.5 bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA]';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');
  const { register } = useAuth();
  const { error: toastError, success: toastSuccess } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [website, setWebsite] = useState('');
  const [formLoadedAt] = useState(() => Date.now());

  const handleGoogleAuth = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsGoogleLoading(true);
    try {
      const res = await fetch(`${siteConfig.urls.api}/api/v1/auth/google`, {
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.url) {
          window.location.href = json.data.url;
          return;
        }
      }
      window.location.href = `${siteConfig.urls.api}/api/v1/auth/google`;
    } catch {
      window.location.href = `${siteConfig.urls.api}/api/v1/auth/google`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 10) {
      setErrorMsg('Password must be at least 10 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      await register(name, email, password, undefined, {
        website: website.trim(),
        formLoadedAt,
      });
      toastSuccess('Account Registered', '6-digit verification code sent to your email.');
      const params = new URLSearchParams();
      params.set('email', email);
      if (redirectUrl) {
        params.set('redirect', redirectUrl);
      }
      router.push(`/verify-email?${params.toString()}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setErrorMsg(message);
      toastError('Registration Failed', message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-[440px] text-left">
      {/* Floating Error ToastTab above the block — zero layout shift */}
      <ToastTab
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
        className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-20"
      />

      <div className="text-center mb-5 sm:mb-7">
        <h1 className="text-[26px] sm:text-[34px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
          Create Account
        </h1>
        <p className="mt-1 sm:mt-1.5 text-[14px] sm:text-[14.5px] text-[#52525B] font-normal leading-relaxed">
          Please enter your details below.
        </p>
      </div>

      <div className="w-full bg-white border border-black/15 rounded-[4px] p-5 sm:p-8 space-y-4 sm:space-y-6">
        {/* 1. Continue with Google */}
        <a
          href={`${siteConfig.urls.api}/api/v1/auth/google`}
          onClick={handleGoogleAuth}
          className="w-full h-11 rounded-[5px] border border-black/15 hover:border-black/35 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#0A0A0A] font-medium text-[14.5px] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          {isGoogleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#0033FF]" />
          ) : (
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          )}
          <span>{isGoogleLoading ? 'Connecting to Google' : 'Continue with Google'}</span>
        </a>

        {/* 2. Edge-to-Edge Hairline OR Divider Touching Box Sides */}
        <div className="relative -mx-5 sm:-mx-8 flex items-center justify-center">
          <div className="w-full border-t border-black/15" />
          <span className="absolute bg-white px-3 text-[11px] uppercase tracking-[0.06em] text-[#71717A]">
            or
          </span>
        </div>

        {/* 3. Register Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
          <div hidden className="hidden" aria-hidden="true">
            <label htmlFor="register-website">Website</label>
            <input
              id="register-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="register-name"
              className="text-[13px] font-medium text-[#18181B] block mb-2"
            >
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Ramesh Kumar"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="text-[13px] font-medium text-[#18181B] block mb-2"
            >
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="engineer@plant.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="text-[13px] font-medium text-[#18181B] block mb-2"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${INPUT_CLASS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#0A0A0A] transition-colors p-1 focus:outline-none cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" aria-hidden="true" />
                  <span>Creating account</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Log In Link */}
        <div className="text-[14px] text-[#52525B] text-center">
          Already have an account?{' '}
          <Link
            href={redirectUrl ? `/login?redirect=${encodeURIComponent(redirectUrl)}` : '/login'}
            className="inline-flex items-center gap-1 text-[#0033FF] font-medium hover:opacity-80 transition-opacity ml-1"
          >
            <span className="underline underline-offset-[3px] decoration-[#0033FF]/70">Log in</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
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

      {/* Right Split Panel: Crisp White Sign-Up Form */}
      <div className="min-h-[100dvh] flex flex-col bg-white font-geom">
        {/* Top Navigation Row (Mobile Logo + Back to Home) */}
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
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52525B] hover:text-[#0033FF] transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Back to home</span>
          </Link>
        </div>

        {/* Centered Form Container */}
        <div className="flex-1 px-6 py-6 sm:px-10 sm:py-8 lg:px-14 xl:px-16 lg:py-0 flex items-center justify-center">
          <Suspense
            fallback={<div className="text-[13px] text-[#71717A]">Loading registration</div>}
          >
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
