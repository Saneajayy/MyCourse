'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { useToast, ToastTab } from '../../components/ui';
import { useAuth, User } from '../../context/auth-context';
import { apiClient } from '../../lib/api-client';
import { ArrowLeft, ArrowRight, Check, Loader2, RotateCw } from 'lucide-react';

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession, user } = useAuth();
  const initialEmail = searchParams.get('email') || user?.email || '';
  const initialOtp = searchParams.get('otp') || searchParams.get('token') || '';
  const redirectParam = searchParams.get('redirect');

  const { success: toastSuccess, error: toastError } = useToast();

  const [email, setEmail] = useState<string>(initialEmail);
  const [isEditingEmail, setIsEditingEmail] = useState<boolean>(!initialEmail);
  const [digits, setDigits] = useState<string[]>(() => {
    if (initialOtp && initialOtp.length === 6 && /^\d+$/.test(initialOtp)) {
      return initialOtp.split('');
    }
    return ['', '', '', '', '', ''];
  });
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [infoMessage, setInfoMessage] = useState<string>('');
  const [resendCooldown, setResendCooldown] = useState<number>(initialEmail ? 60 : 0);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [formLoadedAt] = useState(() => Date.now());

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isVerifyingRef = useRef(false);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Sync email from auth session if navigated without email in URL
  useEffect(() => {
    if (!email && user?.email) {
      setEmail(user.email);
      setIsEditingEmail(false);
      setResendCooldown(60);
    }
  }, [user?.email, email]);

  // Focus first empty input on mount
  useEffect(() => {
    if (email && !isEditingEmail) {
      const firstEmptyIndex = digits.findIndex((d) => !d);
      const focusIndex = firstEmptyIndex === -1 ? 0 : firstEmptyIndex;
      inputRefs.current[focusIndex]?.focus();
    }
  }, [email, isEditingEmail, digits]);

  // Auto verify if complete 6-digit OTP provided in URL
  useEffect(() => {
    if (initialEmail && initialOtp && initialOtp.length === 6 && /^\d+$/.test(initialOtp)) {
      executeVerification(initialEmail, initialOtp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDigitChange = (index: number, value: string) => {
    const rawVal = value.replace(/\D/g, '');
    const newDigits = [...digits];

    if (!rawVal) {
      newDigits[index] = '';
      setDigits(newDigits);
      return;
    }

    newDigits[index] = rawVal[rawVal.length - 1] || '';
    setDigits(newDigits);
    setErrorMessage('');
    setInfoMessage('');

    // Auto advance to next input box
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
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
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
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
  };

  const executeVerification = async (targetEmail: string, otpCode: string) => {
    if (isVerifyingRef.current) return;

    if (!targetEmail.trim()) {
      setErrorMessage('Please provide your email address.');
      setIsEditingEmail(true);
      return;
    }
    if (otpCode.length !== 6) {
      setErrorMessage('Please enter all 6 digits.');
      return;
    }

    isVerifyingRef.current = true;
    setStatus('verifying');
    setErrorMessage('');

    try {
      const res = await apiClient<{
        success?: boolean;
        message?: string;
        user?: User;
        accessToken?: string;
        defaultRedirect?: string;
        data?: {
          user?: User;
          accessToken?: string;
          defaultRedirect?: string;
        };
      }>('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({
          email: targetEmail.trim(),
          otp: otpCode,
        }),
        skipAuth: true,
      });

      const verifiedUser = res?.user || res?.data?.user;
      const accessToken = res?.accessToken || res?.data?.accessToken;
      const defaultRedirect = res?.defaultRedirect || res?.data?.defaultRedirect;

      if (verifiedUser && accessToken) {
        setSession(verifiedUser, accessToken);
      }

      setStatus('success');
      toastSuccess('Welcome to HydroBasics!', 'Account verified and signed in.');

      const targetDestination = redirectParam || defaultRedirect || '/dashboard';

      setTimeout(() => {
        router.push(targetDestination);
      }, 500);
    } catch (err: unknown) {
      isVerifyingRef.current = false;
      setStatus('error');
      const msg = err instanceof Error ? err.message : 'Invalid or expired verification code.';
      setErrorMessage(msg);
      toastError('Verification Failed', msg);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeVerification(email, digits.join(''));
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;
    if (!email.trim()) {
      setErrorMessage('Please enter your email to receive a verification code.');
      setIsEditingEmail(true);
      return;
    }

    setIsResending(true);
    setErrorMessage('');

    try {
      await apiClient<{ message: string }>('/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), website: '', formLoadedAt }),
        skipAuth: true,
      });

      setResendCooldown(60);
      setInfoMessage('New 6-digit code has been sent to your email.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to resend verification code.';
      setErrorMessage(msg);
      toastError('Resend Failed', msg);
    } finally {
      setIsResending(false);
    }
  };

  const isComplete = digits.every((d) => d.length === 1);

  return (
    <div className="relative w-full max-w-[440px] text-left">
      {/* Floating ToastTabs outside the block — zero layout shift */}
      <ToastTab
        message={errorMessage}
        onDismiss={() => setErrorMessage('')}
        variant="error"
        className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-20"
      />
      <ToastTab
        message={infoMessage}
        onDismiss={() => setInfoMessage('')}
        variant="success"
        className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-20"
      />

      {/* Centered Heading & Subtitle Above Box */}
      <div className="text-center mb-7">
        <h1 className="text-[28px] sm:text-[34px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
          Enter code
        </h1>
        <p className="mt-1.5 text-[14.5px] text-[#52525B] font-normal leading-relaxed">
          We have sent a code to verify your email.{' '}
          {!isEditingEmail && (
            <button
              type="button"
              onClick={() => setIsEditingEmail(true)}
              className="text-[#0033FF] font-medium underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity cursor-pointer"
            >
              Edit
            </button>
          )}
        </p>
      </div>

      {/* Crisp White Swiss Box */}
      <div className="w-full bg-white border border-black/15 rounded-[4px] p-6 sm:p-8 space-y-6">
        {/* Inline Email Editor (shown when Edit clicked or navigated without email) */}
        {isEditingEmail && (
          <div className="flex items-center gap-2 w-full">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineer@plant.com"
              className="flex-1 h-11 px-3.5 bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] text-[14.5px] text-[#0A0A0A] placeholder:text-[#A1A1AA] rounded-[4px] outline-none transition-colors"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setIsEditingEmail(false)}
              className="h-11 px-4 bg-[#0A0A0A] hover:bg-neutral-800 text-white text-[14px] font-medium rounded-[4px] transition-colors cursor-pointer shrink-0"
            >
              Save
            </button>
          </div>
        )}

        {/* 6 Digit OTP Form */}
        <form onSubmit={handleManualSubmit} className="space-y-5">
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
                disabled={status === 'verifying' || status === 'success'}
                className="w-full h-14 sm:h-[58px] text-center text-[22px] sm:text-[24px] font-semibold tabular-nums text-[#0A0A0A] bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] outline-none transition-colors disabled:opacity-50 select-none"
                aria-label={`Digit ${index + 1}`}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={!isComplete || status === 'verifying' || status === 'success'}
            className="w-full h-11 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {status === 'verifying' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" aria-hidden="true" />
                <span>Verifying</span>
              </>
            ) : status === 'success' ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5] text-emerald-400" aria-hidden="true" />
                <span>Verified</span>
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
            <span className="text-[#71717A] tabular-nums ml-1">Resend in {resendCooldown}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isResending}
              className="inline-flex items-center gap-1 text-[#0033FF] font-medium hover:opacity-80 transition-opacity ml-1 cursor-pointer"
            >
              {isResending && <RotateCw className="w-3.5 h-3.5 animate-spin text-[#0033FF]" />}
              <span className="underline underline-offset-[3px] decoration-[#0033FF]/70">
                Resend code
              </span>
              {!isResending && <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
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

      {/* Right Split Panel: Crisp White OTP Verification Form */}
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

        {/* Centered OTP Container */}
        <div className="flex-1 px-6 pb-8 sm:px-10 sm:pb-12 lg:px-14 xl:px-16 flex items-center justify-center">
          <Suspense
            fallback={<div className="text-[13px] text-[#71717A]">Loading verification</div>}
          >
            <VerifyEmailForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
