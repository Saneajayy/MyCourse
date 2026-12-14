'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast, ToastTab } from '../../components/ui';
import { apiClient } from '../../lib/api-client';
import { ArrowLeft, ArrowRight, Check, Loader2, RotateCw } from 'lucide-react';

const INPUT_CLASS =
  'w-full h-11 px-3.5 bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA]';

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
  const [website, setWebsite] = useState('');
  const [formLoadedAt] = useState(() => Date.now());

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
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          website: website.trim(),
          formLoadedAt,
        }),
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
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          website: website.trim(),
          formLoadedAt,
        }),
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
    <div className="relative w-full max-w-[440px] text-left">
      {/* Floating Error ToastTab above the block — zero layout shift */}
      <ToastTab
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
        className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-20"
      />

      {step === 'email' ? (
        <>
          <div className="text-center mb-7">
            <h1 className="text-[28px] sm:text-[34px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
              Reset Password
            </h1>
            <p className="mt-1.5 text-[14.5px] text-[#52525B] font-normal leading-relaxed">
              Please enter your registered email below.
            </p>
          </div>

          <div className="w-full bg-white border border-black/15 rounded-[4px] p-6 sm:p-8 space-y-6">
            <form onSubmit={handleSendCode} className="space-y-4">
              <div hidden className="hidden" aria-hidden="true">
                <label htmlFor="forgot-website">Website</label>
                <input
                  id="forgot-website"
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
                  htmlFor="forgot-email"
                  className="text-[13px] font-medium text-[#18181B] block mb-2"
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
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-600">
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isLoading || !email.trim()}
                  className="w-full h-11 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" aria-hidden="true" />
                      <span>Sending code</span>
                    </>
                  ) : (
                    <>
                      <span>Send reset code</span>
                      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Back to Log In */}
            <div className="text-[14px] text-[#52525B] text-center">
              Remember your password?{' '}
              <Link
                href="/login"
                className="inline-flex items-center gap-1 text-[#0033FF] font-medium hover:opacity-80 transition-opacity ml-1"
              >
                <span className="underline underline-offset-[3px] decoration-[#0033FF]/70">
                  Log in
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="text-center mb-7">
            <h1 className="text-[28px] sm:text-[34px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
              Enter code
            </h1>
            <p className="mt-1.5 text-[14.5px] text-[#52525B] font-normal leading-relaxed">
              We have sent a code to verify your email.{' '}
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setErrorMsg(null);
                  isVerifyingRef.current = false;
                  setIsVerifying(false);
                }}
                className="text-[#0033FF] font-medium underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity cursor-pointer"
              >
                Edit
              </button>
            </p>
          </div>

          <div className="w-full bg-white border border-black/15 rounded-[4px] p-6 sm:p-8 space-y-6">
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
                    className="w-full h-14 sm:h-[58px] text-center text-[22px] sm:text-[24px] font-semibold tabular-nums text-[#0A0A0A] bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] outline-none transition-colors disabled:opacity-50 select-none"
                    aria-label={`Digit ${index + 1}`}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={!isComplete || isVerifying}
                className="w-full h-11 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" aria-hidden="true" />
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

            {/* Single Clean Resend Line */}
            <div className="text-center text-[14px] text-[#52525B]">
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
                  className="inline-flex items-center gap-1 text-[#0033FF] font-medium hover:opacity-80 transition-opacity ml-1 cursor-pointer"
                >
                  {isResending && <RotateCw className="w-3.5 h-3.5 animate-spin text-[#0033FF]" />}
                  <span className="underline underline-offset-[3px] decoration-[#0033FF]/70">
                    Resend code
                  </span>
                  {!isResending && (
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  )}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function ForgotPasswordPage() {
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

      {/* Right Split Panel: Crisp White Reset Password Form */}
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

        {/* Centered Form Container */}
        <div className="flex-1 px-6 pb-8 sm:px-10 sm:pb-12 lg:px-14 xl:px-16 flex items-center justify-center">
          <Suspense fallback={<div className="text-[13px] text-[#71717A]">Loading form</div>}>
            <ForgotPasswordContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
