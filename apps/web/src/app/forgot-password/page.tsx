'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast, ToastTab } from '../../components/ui';
import { apiClient } from '../../lib/api-client';
import { ArrowLeft, ArrowRight, Check, Loader2, RotateCw } from 'lucide-react';

const INPUT_CLASS =
  'w-full h-11 px-3.5 bg-[#1B1C20] border border-white/15 hover:border-white/25 focus:border-white/50 rounded-[4px] text-white text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#71717A]';

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const initialStep = searchParams.get('step') === 'otp' && initialEmail ? 'otp' : 'email';

  const { error: toastError, success: toastSuccess } = useToast();

  const [email, setEmail] = useState(initialEmail);
  const [step, setStep] = useState<'email' | 'otp'>(initialStep);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState<number>(initialStep === 'otp' ? 60 : 0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isVerifyingRef = useRef(false);

  // Focus first input box on switching to OTP step
  useEffect(() => {
    if (step === 'otp') {
      const firstEmptyIndex = digits.findIndex((d) => !d);
      const focusIndex = firstEmptyIndex === -1 ? 0 : firstEmptyIndex;
      inputRefs.current[focusIndex]?.focus();
    }
  }, [step]);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Step 1: Send 6-digit OTP code to email
  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email.trim()) return;

    setErrorMsg(null);
    setIsLoading(true);

    try {
      await apiClient('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
        skipAuth: true,
      });

      setStep('otp');
      setResendCooldown(60);
      setDigits(['', '', '', '', '', '']);
      isVerifyingRef.current = false;
      setIsVerifying(false);
      toastSuccess('Code Sent', 'A 6-digit reset code was sent to your email.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setErrorMsg(msg);
      toastError('Request Error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Handle individual digit inputs
  const handleDigitChange = (index: number, value: string) => {
    if (isVerifyingRef.current) return;

    const rawVal = value.replace(/\D/g, '');
    const newDigits = [...digits];

    if (!rawVal) {
      newDigits[index] = '';
      setDigits(newDigits);
      return;
    }

    newDigits[index] = rawVal[rawVal.length - 1] || '';
    setDigits(newDigits);
    setErrorMsg(null);

    // Auto-advance to next box
    if (index < 5 && rawVal) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify if all 6 digits are provided
    const combined = newDigits.join('');
    if (combined.length === 6 && newDigits.every((d) => d !== '')) {
      handleVerifyOtp(combined);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!isVerifyingRef.current && digits.every((d) => d !== '')) {
        handleVerifyOtp();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (isVerifyingRef.current) return;

    const pastedData = e.clipboardData.getData('text').trim();
    const cleanNumbers = pastedData.replace(/\D/g, '').slice(0, 6);

    if (!cleanNumbers) return;

    const newDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = cleanNumbers[i] || '';
    }
    setDigits(newDigits);

    const nextIndex = Math.min(cleanNumbers.length, 5);
    inputRefs.current[nextIndex]?.focus();

    if (cleanNumbers.length === 6) {
      handleVerifyOtp(cleanNumbers);
    }
  };

  // Step 3: Verify OTP and navigate to /reset-password
  const handleVerifyOtp = async (codeToVerify?: string) => {
    if (isVerifyingRef.current) return;

    const otpCode = codeToVerify || digits.join('');
    if (otpCode.length !== 6) {
      setErrorMsg('Please enter all 6 digits of your reset code.');
      return;
    }

    isVerifyingRef.current = true;
    setErrorMsg(null);
    setIsVerifying(true);

    try {
      const res = await apiClient<{
        success?: boolean;
        resetToken?: string;
        data?: { resetToken?: string };
      }>('/auth/verify-reset-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otpCode.trim(),
        }),
        skipAuth: true,
      });

      const token = res?.resetToken || res?.data?.resetToken;
      if (!token) {
        throw new Error('Reset token was not received. Please request a new code.');
      }

      toastSuccess('Code Verified', 'Please enter your new password.');
      router.push(`/reset-password?token=${encodeURIComponent(token)}`);
    } catch (err: unknown) {
      isVerifyingRef.current = false;
      setIsVerifying(false);
      const msg = err instanceof Error ? err.message : 'Invalid or expired reset code';
      setErrorMsg(msg);
      toastError('Verification Failed', msg);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setErrorMsg(null);

    try {
      await apiClient('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
        skipAuth: true,
      });

      setResendCooldown(60);
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      toastSuccess('New Code Sent', 'A fresh 6-digit reset code has been sent to your email.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to resend code';
      setErrorMsg(msg);
      toastError('Resend Error', msg);
    } finally {
      setIsResending(false);
    }
  };

  const isComplete = digits.every((d) => d.length === 1);

  return (
    <div className="relative w-full max-w-[420px] text-left">
      {/* Floating Error ToastTab outside space-y-6 — zero layout shift */}
      <ToastTab
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
        className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-20"
      />

      <div className="w-full space-y-6">
        {step === 'email' ? (
          <>
            {/* Header */}
            <div className="space-y-2.5 text-center">
              <h1 className="text-[28px] sm:text-[34px] font-medium text-white tracking-[-0.025em] leading-[1.12]">
                Forgot your password?
              </h1>
              <p className="text-[14px] text-[#A1A1AA] leading-relaxed">
                Enter your registered email to receive a 6-digit code.
              </p>
            </div>

            {/* Email Input Form */}
            <form onSubmit={handleSendCode} className="space-y-5">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#A1A1AA] block mb-2"
                >
                  Registered Email
                </label>
                <div className="relative">
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    placeholder="engineer@plant.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${INPUT_CLASS} pr-10`}
                  />
                  {email.includes('@') && email.length > 4 && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-400">
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email.trim()}
                className="w-full h-11 rounded-[5px] bg-white hover:bg-neutral-200 active:bg-neutral-300 text-[#0A0A0A] font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" aria-hidden="true" />
                    <span>Sending code</span>
                  </>
                ) : (
                  <>
                    <span>Send reset code</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  </>
                )}
              </button>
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
        ) : (
          <>
            {/* Header */}
            <div className="space-y-2.5 text-center">
              <h1 className="text-[28px] sm:text-[34px] font-medium text-white tracking-[-0.025em] leading-[1.12]">
                Verify your email.
              </h1>
              <p className="text-[14px] text-[#A1A1AA] leading-relaxed">
                Enter the 6-digit code sent to{' '}
                <span className="text-white font-medium">{email}</span>
              </p>
            </div>

            {/* 6 Digit OTP Inputs Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyOtp();
              }}
              className="space-y-5"
            >
              <div className="grid grid-cols-6 gap-2 sm:gap-2.5" onPaste={handlePaste}>
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    id={`otp-input-${index}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="\d*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={isVerifying}
                    className="w-full h-14 sm:h-[58px] text-center text-[22px] sm:text-[24px] font-semibold tabular-nums text-white bg-[#1B1C20] border border-white/15 hover:border-white/25 focus:border-white/50 rounded-[5px] outline-none transition-colors disabled:opacity-50 select-none"
                    aria-label={`Digit ${index + 1}`}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={!isComplete || isVerifying}
                className="w-full h-11 rounded-[5px] bg-white hover:bg-neutral-200 active:bg-neutral-300 text-[#0A0A0A] font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" aria-hidden="true" />
                    <span>Verifying</span>
                  </>
                ) : (
                  <>
                    <span>Verify</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  </>
                )}
              </button>
            </form>

            {/* Resend & Wrong Account Links */}
            <div className="space-y-2.5 text-center text-[14px]">
              <div className="text-[#A1A1AA]">
                Didn&apos;t receive the code?{' '}
                {resendCooldown > 0 ? (
                  <span className="text-[#71717A] tabular-nums ml-1">
                    Resend in {resendCooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={isResending}
                    className="inline-flex items-center gap-1.5 text-white font-medium hover:opacity-80 transition-opacity ml-1 cursor-pointer"
                  >
                    {isResending && <RotateCw className="w-3.5 h-3.5 animate-spin text-white" />}
                    <span className="underline underline-offset-[3px] decoration-white/60">
                      Resend code
                    </span>
                  </button>
                )}
              </div>

              <div className="text-[#71717A]">
                Wrong email?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setErrorMsg(null);
                    isVerifyingRef.current = false;
                    setIsVerifying(false);
                  }}
                  className="inline-flex items-center gap-1 text-white font-medium hover:opacity-80 transition-opacity ml-1 cursor-pointer"
                >
                  <span className="underline underline-offset-[3px] decoration-white/60">
                    Try another email
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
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

      {/* Right Split Panel: Charcoal Dark Forgot Password Form */}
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

        {/* Centered Form Container */}
        <div className="flex-1 px-6 pb-12 sm:px-10 lg:px-14 xl:px-16 flex items-center justify-center">
          <Suspense
            fallback={
              <div className="uppercase text-[12px] tracking-[0.05em] text-[#A1A1AA]">
                Loading form
              </div>
            }
          >
            <ForgotPasswordContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
