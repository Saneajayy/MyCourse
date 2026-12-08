'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast, ToastTab } from '../../components/ui';
import { apiClient } from '../../lib/api-client';
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';

const INPUT_CLASS =
  'w-full h-11 px-3.5 bg-[#1B1C20] border border-white/15 hover:border-white/25 focus:border-white/50 rounded-[4px] text-white text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#71717A]';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') || '';

  const { error: toastError, success: toastSuccess } = useToast();

  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialToken) {
      setToken(initialToken);
    }
  }, [initialToken]);

  const isTokenInvalid = !token?.trim() || token === 'undefined' || token === 'null';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isTokenInvalid) {
      setErrorMsg('Reset token is missing or invalid. Please request a verification code.');
      return;
    }

    if (newPassword.length < 10) {
      setErrorMsg('Password must be at least 10 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      await apiClient('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token: token.trim(),
          password: newPassword,
          newPassword,
        }),
        skipAuth: true,
      });

      setIsSuccess(true);
      toastSuccess(
        'Password Updated',
        'Your password was successfully updated. Sign in with your new password.',
      );
      router.push('/login');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid or expired reset token';
      setErrorMsg(msg);
      toastError('Reset Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-[420px] text-left">
      {/* Floating Error ToastTab outside space-y-6 — zero layout shift */}
      <ToastTab
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
        className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-20"
      />

      <div className="w-full space-y-6">
        {isSuccess ? (
          <div className="text-center py-8 space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-white mx-auto" />
            <p className="text-[14px] text-[#A1A1AA]">Password updated. Redirecting to sign in</p>
          </div>
        ) : isTokenInvalid ? (
          <div className="text-center space-y-5">
            <div className="w-11 h-11 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center">
              <AlertCircle className="w-5 h-5 stroke-[2]" />
            </div>
            <div className="space-y-2">
              <h1 className="text-[28px] sm:text-[34px] font-medium text-white tracking-[-0.025em] leading-[1.12]">
                Reset token required.
              </h1>
              <p className="text-[14px] text-[#A1A1AA] leading-relaxed">
                To reset your password, start by requesting a 6-digit code for your email address.
              </p>
            </div>
            <div className="pt-1">
              <Link
                href="/forgot-password"
                className="w-full h-11 rounded-[5px] bg-white hover:bg-neutral-200 active:bg-neutral-300 text-[#0A0A0A] font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Request reset code</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="space-y-2.5 text-center">
              <h1 className="text-[28px] sm:text-[34px] font-medium text-white tracking-[-0.025em] leading-[1.12]">
                Create new password.
              </h1>
              <p className="text-[14px] text-[#A1A1AA] leading-relaxed">
                Choose a new password of at least 10 characters.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* New Password */}
              <div>
                <label
                  htmlFor="reset-password"
                  className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#A1A1AA] block mb-2"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="reset-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Create a new password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white transition-colors p-1 focus:outline-none cursor-pointer"
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#A1A1AA] block mb-2"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="reset-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white transition-colors p-1 focus:outline-none cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-[5px] bg-white hover:bg-neutral-200 active:bg-neutral-300 text-[#0A0A0A] font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" aria-hidden="true" />
                      <span>Updating password</span>
                    </>
                  ) : (
                    <>
                      <span>Save new password</span>
                      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Back to Login */}
            <div className="text-[14px] text-[#A1A1AA] text-center">
              Remember your password?{' '}
              <Link
                href="/login"
                className="inline-flex items-center gap-1 text-white font-medium hover:opacity-80 transition-opacity ml-1"
              >
                <span className="underline underline-offset-[3px] decoration-white/60">
                  Sign in
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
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

      {/* Right Split Panel: Charcoal Dark Reset Password Form */}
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

        {/* Centered Reset Form Container */}
        <div className="flex-1 px-6 pb-12 sm:px-10 lg:px-14 xl:px-16 flex items-center justify-center">
          <Suspense
            fallback={
              <div className="uppercase text-[12px] tracking-[0.05em] text-[#A1A1AA]">
                Loading reset form
              </div>
            }
          >
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
