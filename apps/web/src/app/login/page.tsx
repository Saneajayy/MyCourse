'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { useToast, ToastTab } from '../../components/ui';
import { siteConfig } from '../../config/site';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2 } from 'lucide-react';

const INPUT_CLASS =
  'w-full h-11 px-3.5 bg-[#1B1C20] border border-white/15 hover:border-white/25 focus:border-white/50 rounded-[4px] text-white text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#71717A]';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const { login } = useAuth();
  const { error: toastError, success: toastSuccess } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    setIsLoading(true);

    try {
      const result = await login(email, password);

      if (result.requires2FA && result.tempToken) {
        toastSuccess('Password verified', 'Please enter your two-factor authentication code.');
        const targetRedirect = searchParams.get('redirect') || '/admin';
        router.push(`/admin/2fa?redirect=${encodeURIComponent(targetRedirect)}`);
        return;
      }

      const explicitRedirect = searchParams.get('redirect');

      if (result.user?.role === 'ADMIN') {
        const adminDest =
          explicitRedirect && explicitRedirect.startsWith('/admin') ? explicitRedirect : '/admin';
        toastSuccess('Welcome Admin', 'Redirecting to Admin Console...');
        router.push(adminDest);
        return;
      }

      if (explicitRedirect) {
        toastSuccess('Welcome back!', 'Successfully logged in.');
        router.push(explicitRedirect);
      } else {
        toastSuccess('Welcome back!', 'Successfully logged in to your account.');
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid email or password';
      setErrorMsg(message);
      toastError('Login Failed', message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-[420px] text-left">
      {/* Floating Error ToastTab above the form — outside space-y-6 so zero layout shift */}
      <ToastTab
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
        className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-20"
      />

      <div className="w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-[28px] sm:text-[34px] font-medium text-white tracking-[-0.025em] leading-[1.12]">
            Sign in to your account.
          </h1>
        </div>

        {/* Password Updated Banner */}
        {searchParams.get('message') === 'password-changed' && !errorMsg && (
          <div className="p-3.5 rounded-[4px] border border-emerald-500/25 bg-emerald-500/10 text-emerald-300 text-[13.5px] font-normal flex items-center gap-2.5">
            <Check className="w-4 h-4 text-emerald-400 shrink-0 stroke-[2.25]" />
            <span>Password updated successfully. Please sign in with your new password.</span>
          </div>
        )}

        {/* 1. Continue with Google */}
        <a
          href={`${siteConfig.urls.api}/api/v1/auth/google`}
          onClick={handleGoogleAuth}
          className="w-full h-11 rounded-[5px] border border-white/15 hover:border-white/25 bg-[#222327] hover:bg-[#2A2B30] active:bg-[#2F3036] text-white font-medium text-[14.5px] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          {isGoogleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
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

        {/* 2. Hairline OR Divider */}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-white/15" />
          <span className="absolute bg-[#18181B] px-3 text-[11px] uppercase tracking-[0.06em] text-[#71717A]">
            or
          </span>
        </div>

        {/* 3. Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#A1A1AA] block mb-2"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineer@plant.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="login-password"
                className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#A1A1AA] block"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[12.5px] text-[#A1A1AA] hover:text-white transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`${INPUT_CLASS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white transition-colors p-1 focus:outline-none cursor-pointer"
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
              className="w-full h-11 rounded-[5px] bg-white hover:bg-neutral-200 active:bg-neutral-300 text-[#0A0A0A] font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" aria-hidden="true" />
                  <span>Signing in</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Create Account Link */}
        <div className="text-[14px] text-[#A1A1AA] text-center">
          New here?{' '}
          <Link
            href={
              redirectUrl ? `/register?redirect=${encodeURIComponent(redirectUrl)}` : '/register'
            }
            className="inline-flex items-center gap-1 text-white font-medium hover:opacity-80 transition-opacity ml-1"
          >
            <span className="underline underline-offset-[3px] decoration-white/60">
              Create an account
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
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

      {/* Right Split Panel: Charcoal Dark Sign-In Form */}
      <div className="min-h-screen flex flex-col bg-[#18181B] font-reddit">
        {/* Top Navigation Row (Mobile Logo + Back to Home) */}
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
            href="/"
            className="uppercase inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] tracking-[0.05em] text-[#A1A1AA] hover:text-white transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Back to home</span>
          </Link>
        </div>

        {/* Centered Form Container */}
        <div className="flex-1 px-6 pb-12 sm:px-10 lg:px-14 xl:px-16 flex items-center justify-center">
          <Suspense
            fallback={
              <div className="uppercase text-[12px] tracking-[0.05em] text-[#A1A1AA]">
                Loading sign in...
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
