'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { apiClient, getAccessToken } from '../../lib/api-client';
import { siteConfig } from '../../config/site';
import { useToast } from '../../components/ui';
import {
  Tag,
  AlertTriangle,
  MailCheck,
  RefreshCw,
  Loader2,
  X,
  ArrowLeft,
  ArrowRight,
  Check,
} from 'lucide-react';
import { computeOrderTotals, TaxConfig } from '../../lib/tax';
import { PaymentSuccessModal, PaymentSuccessData } from '../../components/PaymentSuccessModal';

interface CourseProduct {
  id: string;
  title: string;
  slug: string;
  pricePaise: number;
  compareAtPricePaise?: number | null;
  validityDays: number;
  description?: string;
}

interface CouponData {
  code: string;
  type: 'PERCENT' | 'FLAT';
  value: number;
  productId?: string | null;
  isActive: boolean;
}

export interface ServerPriceQuote {
  productId: string;
  courseTitle: string;
  courseSlug: string;
  basePricePaise: number;
  discountPaise: number;
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  currency: string;
  isTaxApplicable: boolean;
  taxRatePercent: number;
  pricesTaxInclusive: boolean;
  coupon: {
    code: string;
    discountPaise: number;
    type: string;
    value: number;
  } | null;
}

declare global {
  interface Window {
    Razorpay?: unknown;
  }
}

function GPayLogo({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 46 19"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Pay"
    >
      <g transform="translate(0, 1) scale(0.72)">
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
      </g>
      <text
        x="19.5"
        y="14.5"
        fill="#5F6368"
        fontSize="14"
        fontWeight="600"
        fontFamily="system-ui, -apple-system, 'Google Sans', Roboto, sans-serif"
        letterSpacing="-0.02em"
      >
        Pay
      </text>
    </svg>
  );
}

function VisaLogo({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="3.5 1.2 43 15.5"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Visa"
    >
      <path
        d="M19.4 16.5L21.8 1.5H25.6L23.2 16.5H19.4ZM35.8 1.8C35 1.5 33.7 1.2 32.1 1.2C28.4 1.2 25.8 3.2 25.8 6C25.8 8.1 27.6 9.3 28.9 10C30.2 10.7 30.7 11.1 30.7 11.8C30.7 12.9 29.5 13.4 28.3 13.4C26.8 13.4 25.9 13.1 24.6 12.4L24.1 12.1L23.4 15.3C24.4 15.8 26.2 16.2 28.1 16.2C32.1 16.2 34.7 14.2 34.7 11.4C34.7 9 32.7 7.7 31.1 6.9C29.9 6.3 29.4 5.9 29.4 5.2C29.4 4.5 30.1 3.9 31.5 3.9C32.7 3.9 33.7 4.2 34.6 4.6L35 4.8L35.8 1.8ZM43 1.5H40C39.1 1.5 38.3 1.8 38 2.6L32.4 16.5H36.4L37.2 14.1H42.1L42.6 16.5H46.3L43 1.5ZM38.3 11.1L40.3 5.3L41.5 11.1H38.3ZM16.2 1.5L12.5 11.8L12.1 9.9C11.4 7.5 10 5 8 3.7L11.5 16.5H15.5L20.2 1.5H16.2Z"
        fill="#1A1F71"
      />
      <path
        d="M9.6 1.5H3.6L3.5 1.8C8.2 3 11.8 6.1 13.1 9.5L11.9 3.1C11.7 2 10.7 1.5 9.6 1.5Z"
        fill="#F7B600"
      />
    </svg>
  );
}

function MastercardLogo({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="2 2 34 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mastercard"
    >
      <circle cx="12" cy="12" r="10" fill="#EB001B" />
      <circle cx="26" cy="12" r="10" fill="#F79E1B" />
      <path
        d="M19 5.35C20.9 6.9 22.1 9.3 22.1 12C22.1 14.7 20.9 17.1 19 18.65C17.1 17.1 15.9 14.7 15.9 12C15.9 9.3 17.1 6.9 19 5.35Z"
        fill="#FF5F00"
      />
    </svg>
  );
}

function PaytmLogo({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 1 54 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Paytm"
    >
      <text
        x="0"
        y="15.5"
        fill="#002970"
        fontSize="17"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        letterSpacing="-0.03em"
      >
        Pay
      </text>
      <text
        x="32"
        y="15.5"
        fill="#00BAF2"
        fontSize="17"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
        letterSpacing="-0.03em"
      >
        tm
      </text>
    </svg>
  );
}

function RazorpayLogo({ className = 'h-3.5 w-auto' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 88 19"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Razorpay"
    >
      <g transform="translate(0, 1) scale(0.72)">
        <path
          d="M22.436 0l-11.91 7.773-1.174 4.276 6.625-4.297L11.65 24h4.391l6.395-24zM14.26 10.098L3.389 17.166 1.564 24h9.008l3.688-13.902Z"
          fill="#00BAF2"
        />
      </g>
      <text
        x="19"
        y="14.5"
        fill="#072654"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.02em"
      >
        Razorpay
      </text>
    </svg>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="min-h-[100dvh] w-full bg-white text-[#0A0A0A] font-geom grid grid-cols-1 lg:grid-cols-2 select-none">
      {/* Desktop Left Panel Skeleton */}
      <div className="hidden lg:flex lg:flex-col lg:justify-between relative overflow-hidden border-r border-black/15 lg:sticky lg:top-0 lg:h-[100dvh]">
        <Image
          src="/fractal-glass-5.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-center select-none"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 xl:p-7">
          <div className="font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.9] text-white">
            <span className="font-reddit font-extrabold text-[26px] xl:text-[30px] tracking-[0.01em] uppercase leading-[0.9]">
              HYDRO
            </span>
            <span className="font-reddit font-extrabold text-[26px] xl:text-[30px] tracking-[0.01em] uppercase leading-[0.9]">
              BASICS
            </span>
          </div>
        </div>

        <div className="relative z-10 w-full px-10 pb-10 xl:px-14 xl:pb-14 space-y-5 animate-pulse">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="h-8 w-64 bg-white/20 rounded-[4px]" />
              <div className="h-6 w-28 bg-white/15 rounded-[4px]" />
            </div>
            <div className="h-4 w-4/5 bg-white/15 rounded-[4px]" />
          </div>

          <div className="-mx-10 xl:-mx-14 border-b border-white/15" />

          <div className="flex items-end justify-between gap-6 pt-1">
            <div className="flex-1 max-w-xs space-y-2">
              <div className="h-3.5 w-32 bg-white/15 rounded-[4px]" />
              <div className="flex items-center gap-2">
                <div className="h-10 flex-1 bg-white/15 rounded-[4px]" />
                <div className="h-10 w-16 bg-white/25 rounded-[4px]" />
              </div>
            </div>
            <div className="flex flex-col items-end space-y-1.5">
              <div className="h-3 w-16 bg-white/15 rounded-[4px]" />
              <div className="h-10 w-28 bg-white/25 rounded-[4px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Top Band Skeleton */}
      <div className="lg:hidden relative w-full min-h-[190px] sm:min-h-[215px] border-b border-black/15 overflow-hidden px-5 pt-4 pb-5 sm:px-8 sm:pt-5 sm:pb-6 flex flex-col">
        <Image
          src="/fractal-glass-5.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center select-none"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30"
          aria-hidden="true"
        />

        <div className="relative z-10 flex-1 flex flex-col justify-between gap-8">
          <div className="flex items-center justify-between">
            <div className="font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.9] text-white">
              <span className="font-reddit font-extrabold text-[21px] tracking-[0.01em] uppercase leading-[0.9]">
                HYDRO
              </span>
              <span className="font-reddit font-extrabold text-[21px] tracking-[0.01em] uppercase leading-[0.9]">
                BASICS
              </span>
            </div>
            <div className="h-3.5 w-20 bg-white/20 rounded-[4px] animate-pulse" />
          </div>

          <div className="flex items-end justify-between gap-3 animate-pulse">
            <div className="w-full max-w-[205px] sm:max-w-[240px] space-y-1.5">
              <div className="h-3 w-28 bg-white/15 rounded-[4px]" />
              <div className="flex items-center gap-1.5">
                <div className="h-9 flex-1 bg-white/15 rounded-[4px]" />
                <div className="h-9 w-14 bg-white/25 rounded-[4px]" />
              </div>
            </div>
            <div className="flex flex-col items-end space-y-1">
              <div className="h-2.5 w-14 bg-white/15 rounded-[4px]" />
              <div className="h-8 w-24 bg-white/25 rounded-[4px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Right White Panel Form Skeleton */}
      <div className="min-h-0 lg:min-h-[100dvh] flex flex-col bg-white">
        <div className="px-5 py-4 sm:px-8 lg:px-10 lg:py-6 flex items-center justify-between animate-pulse">
          <div className="h-4 w-40 bg-black/[0.07] rounded-[4px]" />
          <div className="hidden lg:block h-4 w-24 bg-black/[0.06] rounded-[4px]" />
        </div>

        <div className="flex-1 px-5 pb-10 pt-2 sm:px-8 lg:px-14 xl:px-16 lg:pb-12 flex items-center justify-center">
          <div className="w-full max-w-[440px] space-y-6 animate-pulse">
            <div className="space-y-2">
              <div className="h-8 w-44 bg-black/[0.08] rounded-[4px]" />
              <div className="h-4 w-64 bg-black/[0.05] rounded-[4px]" />
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-2">
                  <div className="h-3 w-20 bg-black/[0.06] rounded-[4px]" />
                  <div className="h-11 w-full bg-black/[0.05] border border-black/10 rounded-[4px]" />
                </div>
                <div className="space-y-2">
                  <div className="h-3 w-20 bg-black/[0.06] rounded-[4px]" />
                  <div className="h-11 w-full bg-black/[0.05] border border-black/10 rounded-[4px]" />
                </div>
              </div>

              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 w-28 bg-black/[0.06] rounded-[4px]" />
                  <div className="h-11 w-full bg-black/[0.05] border border-black/10 rounded-[4px]" />
                </div>
              ))}
            </div>

            <div className="pt-1">
              <div className="h-11 sm:h-12 w-full bg-black/[0.1] rounded-[5px]" />
            </div>

            <div className="border-t border-black/10 pt-5 flex flex-col items-center gap-3.5">
              <div className="h-4 w-32 bg-black/[0.06] rounded-[4px]" />
              <div className="h-3 w-36 bg-black/[0.05] rounded-[4px]" />
              <div className="flex items-center gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-5 w-10 bg-black/[0.06] rounded-[4px]" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseSlugParam = searchParams.get('course') || 'hydraulic-system-basics';

  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();
  const { error: toastError, success: toastSuccess, info: toastInfo } = useToast();

  const [course, setCourse] = useState<CourseProduct | null>(null);
  const [courseLoading, setCourseLoading] = useState(true);

  // Billing Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gstin, setGstin] = useState('');

  // Coupon State
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Checkout Execution State
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);

  // Payment Success Popup Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentModalStatus, setPaymentModalStatus] = useState<'verifying' | 'success'>(
    'verifying',
  );
  const [paymentSuccessData, setPaymentSuccessData] = useState<PaymentSuccessData | null>(null);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  const handleDownloadInvoiceModal = async (e: React.MouseEvent) => {
    if (!paymentSuccessData?.invoiceDbId) return;
    e.preventDefault();
    try {
      setDownloadingInvoice(true);
      const token = getAccessToken();
      const invoiceUrl = `${siteConfig.urls.api}/api/v1/invoices/${paymentSuccessData.invoiceDbId}/download${token ? `?token=${encodeURIComponent(token)}` : ''}`;

      const res = await fetch(invoiceUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });

      if (!res.ok) {
        window.open(invoiceUrl, '_blank');
        return;
      }

      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `Invoice-${(paymentSuccessData.invoiceId || 'Receipt').replace(/[\/\\]/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Invoice download failed:', err);
      const token = getAccessToken();
      const fallbackUrl = `${siteConfig.urls.api}/api/v1/invoices/${paymentSuccessData.invoiceDbId}/download${token ? `?token=${encodeURIComponent(token)}` : ''}`;
      window.open(fallbackUrl, '_blank');
    } finally {
      setDownloadingInvoice(false);
    }
  };

  // Quick preview query parameter support (?modal=success or ?modal=verifying)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const modalParam = params.get('modal');
      if (modalParam === 'success') {
        setPaymentSuccessData({
          orderId: 'ord_demo_1092',
          orderNumber: 'HB-2026-9021',
          transactionId: 'pay_demo_success',
          invoiceId: 'INV-2026-0089',
          invoiceDbId: 'inv_demo_db_id',
          courseTitle: 'Hydraulic System Basics',
          courseSlug: 'hydraulic-system-basics',
          validityDays: 365,
          amountPaise: 499900,
          studentName: 'Ramesh Kumar',
          studentEmail: 'student@example.com',
          paymentMethod: 'UPI (Google Pay)',
          paymentTime: new Date().toISOString(),
        });
        setPaymentModalStatus('success');
        setPaymentModalOpen(true);
      } else if (modalParam === 'verifying') {
        setPaymentModalStatus('verifying');
        setPaymentModalOpen(true);
      }
    }
  }, []);

  // Load Razorpay Checkout Script
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!document.getElementById('razorpay-checkout-script')) {
      const script = document.createElement('script');
      script.id = 'razorpay-checkout-script';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  // Capture UTM parameters from URL and store in sessionStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const utmSource = searchParams.get('utm_source');
    const utmMedium = searchParams.get('utm_medium');
    const utmCampaign = searchParams.get('utm_campaign');

    if (utmSource) sessionStorage.setItem('utm_source', utmSource);
    if (utmMedium) sessionStorage.setItem('utm_medium', utmMedium);
    if (utmCampaign) sessionStorage.setItem('utm_campaign', utmCampaign);
  }, [searchParams]);

  // Tax Configuration State (Loaded from server AppSetting)
  const [taxConfig, setTaxConfig] = useState<TaxConfig | null>(null);

  // Fetch Public Tax Configuration
  useEffect(() => {
    async function fetchTaxConfig() {
      try {
        const res = await fetch(`${siteConfig.urls.api}/api/v1/orders/tax-config`);
        const data = await res.json();
        if (data.success && data.data) {
          setTaxConfig(data.data);
        }
      } catch {
        // Fallback default: zero tax if unreachable
        setTaxConfig({ gstin: '', gstRatePercent: 0, pricesTaxInclusive: true });
      }
    }
    fetchTaxConfig();
  }, []);

  // Fetch Course details
  useEffect(() => {
    async function fetchCourse() {
      try {
        let res = await fetch(`${siteConfig.urls.api}/api/v1/courses/${courseSlugParam}`);
        let data = await res.json();
        if (!data.success || !data.data) {
          // Fallback to fetch public course list
          const listRes = await fetch(`${siteConfig.urls.api}/api/v1/courses`);
          const listData = await listRes.json();
          if (listData.success && Array.isArray(listData.data) && listData.data.length > 0) {
            data = { success: true, data: listData.data[0] };
          }
        }
        if (data.success && data.data) {
          setCourse({
            id: data.data.id,
            title: data.data.title,
            slug: data.data.slug,
            pricePaise: data.data.pricePaise || 499900,
            compareAtPricePaise: data.data.compareAtPricePaise || 999900,
            validityDays: data.data.validityDays || 365,
            description: data.data.description,
          });
        } else {
          throw new Error('Course not found');
        }
      } catch {
        // Fallback default with valid database product ID
        setCourse({
          id: '01a1cf18-f27b-739f-9768-b29c028212b6',
          title: 'Hydraulic System Basics',
          slug: 'hydraulic-system-basics',
          pricePaise: 499900,
          compareAtPricePaise: 999900,
          validityDays: 365,
          description:
            'Comprehensive industrial hydraulic engineering: valve schematics, pump selection, fluid power, and field troubleshooting.',
        });
      } finally {
        setCourseLoading(false);
      }
    }
    fetchCourse();
  }, [courseSlugParam]);

  // Sync user details to form
  useEffect(() => {
    if (user) {
      if (user.name) {
        const parts = user.name.trim().split(/\s+/);
        setFirstName(parts[0] || '');
        setLastName(parts.slice(1).join(' ') || '');
      }
      setEmail(user.email || '');
      if (user.phone) {
        setPhone(user.phone);
      }
    }
  }, [user]);

  // Apply Coupon
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    if (!isAuthenticated) {
      setCouponError('Log in to apply a coupon');
      return;
    }

    setCouponLoading(true);
    setCouponError(null);

    try {
      const code = couponInput.trim().toUpperCase();
      const res = await apiClient<CouponData>(`/coupons/${encodeURIComponent(code)}`);
      if (res && res.isActive) {
        setAppliedCoupon(res);
        toastSuccess('Coupon Applied', `Code ${code} activated successfully.`);
      } else {
        setCouponError('This coupon is no longer active.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid coupon code';
      setCouponError(msg);
      toastError('Coupon Error', msg);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError(null);
  };

  // Server Price Quote State
  const [quote, setQuote] = useState<ServerPriceQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  // Fetch Server Quote whenever course or applied coupon changes
  useEffect(() => {
    if (!course) return;

    let isMounted = true;
    setQuoteLoading(true);

    async function fetchQuote() {
      try {
        const res = await fetch(`${siteConfig.urls.api}/api/v1/orders/quote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseSlug: course?.slug,
            couponCode: appliedCoupon?.code,
          }),
        });
        const data = await res.json();
        if (data.success && data.data && isMounted) {
          setQuote(data.data);
        }
      } catch {
        // Fallback to local computation if server quote endpoint unreachable
        if (isMounted) {
          const base = course?.pricePaise || 499900;
          let disc = 0;
          if (appliedCoupon) {
            disc =
              appliedCoupon.type === 'PERCENT'
                ? Math.round((base * appliedCoupon.value) / 100)
                : appliedCoupon.value * 100;
          }
          const t = computeOrderTotals(base, disc, taxConfig);
          setQuote({
            productId: course?.id || '',
            courseTitle: course?.title || '',
            courseSlug: course?.slug || '',
            basePricePaise: base,
            discountPaise: disc,
            subtotalPaise: t.subtotalPaise,
            taxPaise: t.taxPaise,
            totalPaise: t.totalPaise,
            currency: 'INR',
            isTaxApplicable: t.isTaxApplicable,
            taxRatePercent: t.gstRatePercent,
            pricesTaxInclusive: taxConfig?.pricesTaxInclusive !== false,
            coupon: appliedCoupon
              ? {
                  code: appliedCoupon.code,
                  discountPaise: disc,
                  type: appliedCoupon.type,
                  value: appliedCoupon.value,
                }
              : null,
          });
        }
      } finally {
        if (isMounted) {
          setQuoteLoading(false);
        }
      }
    }

    fetchQuote();

    return () => {
      isMounted = false;
    };
  }, [course, appliedCoupon, taxConfig]);

  // Read price and tax breakdown
  const basePricePaise = quote?.basePricePaise ?? course?.pricePaise ?? 499900;
  const discountPaise = quote?.discountPaise ?? 0;
  const finalPricePaise = quote?.totalPaise ?? basePricePaise;

  // Resend verification email
  const handleResendVerification = async () => {
    setResendingVerification(true);
    try {
      await apiClient('/auth/resend-verification', { method: 'POST' });
      toastSuccess('Verification Sent', 'Please check your inbox for the link.');
    } catch (err: unknown) {
      toastError('Error', err instanceof Error ? err.message : 'Could not send verification email');
    } finally {
      setResendingVerification(false);
    }
  };

  // Check verification status
  const handleCheckVerification = async () => {
    setCheckingVerification(true);
    try {
      const updatedUser = await refreshUser();
      if (updatedUser?.emailVerifiedAt) {
        toastSuccess('Email Confirmed', 'You are now verified and can proceed to pay.');
      } else {
        toastInfo('Pending', 'Email is not verified yet. Please click the link in your email.');
      }
    } catch {
      toastError('Error', 'Failed to refresh verification status.');
    } finally {
      setCheckingVerification(false);
    }
  };

  // Proceed to Checkout
  const handleProceedToPayment = async () => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/checkout');
      return;
    }

    if (!user?.emailVerifiedAt) {
      toastError('Verification Required', 'Please verify your email address to continue.');
      return;
    }

    if (!course) {
      toastError('Error', 'Course details not loaded');
      return;
    }

    if (!firstName.trim()) {
      const msg = 'Please enter your first name.';
      setCheckoutError(msg);
      toastError('First Name Required', msg);
      return;
    }

    if (!lastName.trim()) {
      const msg = 'Please enter your last name.';
      setCheckoutError(msg);
      toastError('Last Name Required', msg);
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();

    if (!phone.trim()) {
      const msg = 'Please enter your mobile phone number to receive your course receipt.';
      setCheckoutError(msg);
      toastError('Phone Number Required', msg);
      return;
    }

    if (!/^[0-9+ -]{10,15}$/.test(phone.trim())) {
      const msg = 'Please enter a valid 10 to 15 digit phone number.';
      setCheckoutError(msg);
      toastError('Invalid Phone', msg);
      return;
    }

    setCheckoutError(null);
    setIsSubmitting(true);

    try {
      // 1. Generate fresh Idempotency-Key for this checkout attempt
      const idempotencyKey = `ord_idem_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      // 2. Read UTM parameters
      const utmSource = sessionStorage.getItem('utm_source') || undefined;
      const utmMedium = sessionStorage.getItem('utm_medium') || undefined;
      const utmCampaign = sessionStorage.getItem('utm_campaign') || undefined;

      // 3. Create Order on Backend
      const orderRes = await apiClient<{
        order: {
          id: string;
          totalPaise: number;
          amountPaise?: number;
          status: string;
          razorpayOrderId?: string;
          gatewayOrderId?: string;
          product: { title: string };
        };
        razorpayOrderId?: string;
        razorpayKeyId?: string;
        gatewayKeyId?: string;
      }>('/orders', {
        method: 'POST',
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          productId: course.id,
          couponCode: appliedCoupon?.code?.trim() || undefined,
          billingDetails: {
            name: fullName,
            email: email.trim(),
            phone: phone.trim(),
            gstin: gstin.trim() ? gstin.trim().toUpperCase() : undefined,
            country: 'IN',
          },
          utmSource,
          utmMedium,
          utmCampaign,
        }),
      });

      const orderData = orderRes.order;

      // Case A: 100% Free / COUPON_100 already PAID
      if (orderData.status === 'PAID') {
        sessionStorage.removeItem('checkout_idempotency_key');
        toastSuccess('Order Complete', 'Access granted to course.');
        setPaymentSuccessData({
          orderId: orderData.id,
          orderNumber: (orderData as any).orderNumber,
          invoiceId: (orderData as any).invoice?.invoiceNumber,
          invoiceDbId: (orderData as any).invoice?.id,
          courseTitle: course.title,
          courseSlug: course.slug,
          validityDays: course.validityDays || 365,
          amountPaise: 0,
          studentName: user?.name || fullName,
          studentEmail: user?.email || email,
          paymentMethod: 'Free / Coupon Access',
          paymentTime: new Date().toISOString(),
        });
        setPaymentModalStatus('success');
        setPaymentModalOpen(true);
        setIsSubmitting(false);
        return;
      }

      // Case B: Razorpay Checkout Modal
      const RazorpayConstructor = (
        window as unknown as { Razorpay: new (opts: unknown) => { open: () => void } }
      ).Razorpay;
      if (!RazorpayConstructor) {
        throw new Error('Payment gateway SDK failed to load. Please check your connection.');
      }

      const totalAmountPaise = orderData.totalPaise ?? orderData.amountPaise ?? finalPricePaise;
      const gatewayOrderId =
        orderRes.razorpayOrderId || orderData.razorpayOrderId || orderData.gatewayOrderId;
      const gatewayKeyId =
        orderRes.razorpayKeyId || orderRes.gatewayKeyId || siteConfig.razorpayKeyId;

      if (!gatewayOrderId) {
        throw new Error('Failed to obtain gateway order identifier. Please retry.');
      }

      const options = {
        key: gatewayKeyId,
        amount: totalAmountPaise,
        currency: 'INR',
        name: siteConfig.brandName,
        description: orderData.product?.title || course.title,
        order_id: gatewayOrderId,
        prefill: {
          name: fullName,
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: {
          color: '#000000',
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          setPaymentModalStatus('verifying');
          setPaymentModalOpen(true);
          setIsSubmitting(false);

          try {
            await apiClient('/payments/verify', {
              method: 'POST',
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            sessionStorage.removeItem('checkout_idempotency_key');
          } catch (err) {
            console.error('Verify call non-fatal error:', err);
          }

          // Poll order until PAID or timeout
          try {
            let attempts = 0;
            while (attempts < 15) {
              const res = await apiClient<{
                id: string;
                orderNumber?: string;
                status: string;
                totalPaise?: number;
                amountPaise?: number;
                paidAt?: string;
                createdAt?: string;
                product?: { title: string; slug: string; validityDays: number };
                invoice?: { id: string; invoiceNumber: string } | null;
              }>(`/orders/${orderData.id}`);

              if (res && res.status === 'PAID') {
                setPaymentSuccessData({
                  orderId: res.id,
                  orderNumber: res.orderNumber,
                  transactionId: response.razorpay_payment_id,
                  invoiceId: res.invoice?.invoiceNumber,
                  invoiceDbId: res.invoice?.id,
                  courseTitle: res.product?.title || course.title,
                  courseSlug: res.product?.slug || course.slug,
                  validityDays: res.product?.validityDays || 365,
                  amountPaise: res.totalPaise ?? res.amountPaise ?? finalPricePaise,
                  studentName: user?.name || fullName,
                  studentEmail: user?.email || email,
                  paymentMethod: 'Online / Razorpay',
                  paymentTime: res.paidAt || res.createdAt || new Date().toISOString(),
                });
                setPaymentModalStatus('success');
                return;
              }
              await new Promise((resolve) => setTimeout(resolve, 1000));
              attempts++;
            }
            router.push(`/order/pending/${orderData.id}`);
          } catch {
            router.push(`/order/pending/${orderData.id}`);
          }
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
            sessionStorage.removeItem('checkout_idempotency_key');
          },
        },
      };

      const rzpInstance = new RazorpayConstructor(options);
      rzpInstance.open();
    } catch (err: unknown) {
      sessionStorage.removeItem('checkout_idempotency_key');
      const msg = err instanceof Error ? err.message : 'Checkout failed';
      setCheckoutError(msg);
      toastError('Payment Initialization Failed', msg);
      setIsSubmitting(false);
    }
  };

  if (courseLoading || authLoading) {
    return <CheckoutSkeleton />;
  }

  return (
    <div className="min-h-[100dvh] w-full bg-white text-[#0A0A0A] font-geom selection:bg-black/10 selection:text-[#0A0A0A] grid grid-cols-1 lg:grid-cols-2">
      {/* ============================================================== */}
      {/* 1. LEFT SPLIT PANEL (Desktop): Fractal Glass + Course Summary  */}
      {/* ============================================================== */}
      <div className="hidden lg:flex lg:flex-col lg:justify-between relative overflow-hidden border-r border-black/15 select-none lg:sticky lg:top-0 lg:h-[100dvh]">
        <Image
          src="/fractal-glass-5.jpg"
          alt="HydroBasics Industrial Hydraulic Engineer"
          fill
          priority
          sizes="50vw"
          className="object-cover object-center select-none"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent"
          aria-hidden="true"
        />

        {/* Top-Left White Brand Logo in Reddit Sans */}
        <div className="relative z-10 p-6 xl:p-7">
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

        {/* Bottom Course Summary, Coupon & Final Price */}
        <div className="relative z-10 w-full px-10 pb-10 xl:px-14 xl:pb-14 space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[28px] xl:text-[34px] font-medium text-white tracking-[-0.025em] leading-[1.12]">
                {course?.title || 'Hydraulic System Basics'}
              </h2>
              <span className="text-[11px] uppercase tracking-[0.05em] font-medium text-white/90 px-2.5 py-1 rounded-[4px] bg-white/10 border border-white/15 shrink-0">
                12 Months Access
              </span>
            </div>
            <p className="w-full text-[12.5px] xl:text-[13.5px] text-white/80 leading-relaxed">
              {course?.description ||
                'Learn hydraulic systems, core components, and practical circuit design from the ground up.'}
            </p>
          </div>

          <div className="-mx-10 xl:-mx-14 border-b border-white/15" />

          {/* Coupon Entry & Final Price */}
          <div className="flex items-end justify-between gap-6 pt-1">
            <div className="flex-1 max-w-xs">
              {appliedCoupon ? (
                <div className="h-10 flex items-center gap-2 px-3.5 rounded-[4px] bg-emerald-500/15 border border-emerald-400/30 backdrop-blur-md text-emerald-300 text-[13px]">
                  <div className="flex items-center gap-2 truncate flex-1">
                    <Tag className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="font-semibold tracking-wide">{appliedCoupon.code}</span>
                    <span className="text-emerald-400/85 tabular-nums text-[12px]">
                      (-₹{(discountPaise / 100).toLocaleString('en-IN')})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-white/85 hover:text-white underline underline-offset-2 text-[12px] font-medium cursor-pointer shrink-0 ml-1"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="relative space-y-2">
                  <p className="text-[12px] text-white/75 font-normal">
                    Use code{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setCouponInput('NEWYEAR27');
                        setCouponError(null);
                      }}
                      className="font-semibold text-[#D4FF00] underline underline-offset-2 decoration-[#D4FF00]/70 hover:opacity-85 transition-opacity cursor-pointer tracking-[0.04em]"
                    >
                      NEWYEAR27
                    </button>
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="COUPON CODE"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="h-10 w-full min-w-0 rounded-[4px] border border-white/20 bg-[#1B1C20]/85 backdrop-blur-md px-3 text-[13px] uppercase tracking-[0.04em] text-white placeholder:text-[#A1A1AA] focus:border-white/50 focus:outline-none transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="h-10 px-4 bg-white hover:bg-neutral-200 active:bg-neutral-300 text-[#0A0A0A] font-medium text-[13.5px] rounded-[4px] transition-colors flex items-center justify-center cursor-pointer disabled:opacity-60 shrink-0"
                    >
                      {couponLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0A0A0A]" />
                      ) : (
                        'Apply'
                      )}
                    </button>
                  </div>
                  {couponError && (
                    <p className="mt-1.5 text-[12px] font-medium text-rose-300 flex items-center gap-1">
                      <X className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                      <span>{couponError}</span>
                    </p>
                  )}
                </form>
              )}
            </div>

            <div className="flex flex-col items-end shrink-0 text-right">
              {discountPaise > 0 && (
                <span className="text-[13px] line-through tabular-nums text-white/60">
                  ₹{(basePricePaise / 100).toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-[11px] uppercase font-medium tracking-[0.06em] text-white/75 mb-1">
                Final Price
              </span>
              <span className="text-[36px] xl:text-[44px] font-semibold tabular-nums tracking-[-0.03em] text-white leading-none">
                ₹{(finalPricePaise / 100).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. MOBILE TOP SUMMARY BAND (Fractal Glass)                     */}
      {/* ============================================================== */}
      <div className="lg:hidden relative w-full min-h-[190px] sm:min-h-[215px] border-b border-black/15 overflow-hidden select-none px-5 pt-4 pb-5 sm:px-8 sm:pt-5 sm:pb-6 flex flex-col">
        <Image
          src="/fractal-glass-5.jpg"
          alt="HydroBasics Industrial Hydraulic Engineer"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center select-none"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30"
          aria-hidden="true"
        />

        <div className="relative z-10 flex-1 flex flex-col justify-between gap-8">
          {/* Mobile Top Header Row */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="font-reddit inline-flex flex-col justify-center -space-y-0.5 leading-[0.9] text-white hover:opacity-85 transition-opacity"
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
              href={isAuthenticated ? '/dashboard' : '/'}
              className="uppercase inline-flex items-center gap-1.5 text-[11.5px] tracking-[0.05em] text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{isAuthenticated ? 'Dashboard' : 'Back to home'}</span>
            </Link>
          </div>

          {/* Mobile Coupon & Final Price (anchored to bottom of image) */}
          <div className="flex items-end justify-between gap-3">
            <div className="w-full max-w-[205px] sm:max-w-[240px] min-w-0">
              {appliedCoupon ? (
                <div className="h-9 flex items-center gap-1.5 px-3 rounded-[4px] bg-emerald-500/20 border border-emerald-400/30 backdrop-blur-md text-emerald-300 text-[12px]">
                  <Tag className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-semibold tracking-wide truncate">{appliedCoupon.code}</span>
                  <span className="text-emerald-400/85 tabular-nums text-[11px] shrink-0">
                    (-₹{(discountPaise / 100).toLocaleString('en-IN')})
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-white hover:text-rose-200 underline text-[11px] font-medium cursor-pointer shrink-0 ml-auto"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="w-full space-y-1.5">
                  <p className="text-[11px] text-white/75 font-normal leading-snug">
                    Use code{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setCouponInput('NEWYEAR27');
                        setCouponError(null);
                      }}
                      className="font-semibold text-[#D4FF00] underline underline-offset-2 decoration-[#D4FF00]/70 hover:opacity-85 transition-opacity cursor-pointer tracking-[0.04em]"
                    >
                      NEWYEAR27
                    </button>
                  </p>
                  <div className="flex items-center gap-1.5 w-full">
                    <input
                      type="text"
                      placeholder="COUPON CODE"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="h-9 flex-1 min-w-0 rounded-[4px] border border-white/20 bg-[#1B1C20]/85 backdrop-blur-md px-2.5 text-[12px] uppercase tracking-[0.04em] text-white placeholder:text-[#A1A1AA] focus:border-white/50 focus:outline-none transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="h-9 px-3.5 bg-white hover:bg-neutral-200 text-[#0A0A0A] font-medium text-[12.5px] rounded-[4px] transition-colors flex items-center justify-center cursor-pointer disabled:opacity-60 shrink-0"
                    >
                      {couponLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0A0A0A]" />
                      ) : (
                        'Apply'
                      )}
                    </button>
                  </div>
                  {couponError && (
                    <p className="mt-1 text-[11px] font-medium text-rose-300 flex items-center gap-1">
                      <X className="w-3 h-3 stroke-[2.5] shrink-0" />
                      <span className="truncate">{couponError}</span>
                    </p>
                  )}
                </form>
              )}
            </div>

            <div className="flex flex-col items-end shrink-0 text-right">
              {discountPaise > 0 && (
                <span className="text-[12px] line-through tabular-nums text-white/60">
                  ₹{(basePricePaise / 100).toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-[10.5px] uppercase font-medium tracking-[0.05em] text-white/75 mb-0.5">
                Final Price
              </span>
              <span className="text-[32px] sm:text-[36px] font-semibold tabular-nums tracking-[-0.03em] text-white leading-none">
                ₹{(finalPricePaise / 100).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. RIGHT SPLIT PANEL: Crisp White Billing & Payment Form       */}
      {/* ============================================================== */}
      <div className="min-h-0 lg:min-h-[100dvh] flex flex-col bg-white font-geom">
        {/* Top Row (Account Status + Desktop Back Link) */}
        <div className="px-5 py-4 sm:px-8 lg:px-10 lg:py-6 flex items-center justify-between select-none">
          <div>
            {!isAuthenticated ? (
              <div className="text-[13px] text-[#52525B]">
                Already enrolled?{' '}
                <Link
                  href="/login?redirect=/checkout"
                  className="inline-flex items-center gap-1 font-medium text-[#0033FF] hover:opacity-80 transition-opacity ml-0.5"
                >
                  <span className="underline underline-offset-[3px] decoration-[#0033FF]/70">
                    Sign in
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-[#52525B]">Signed in as</span>
                <span className="text-[13px] font-medium text-[#0A0A0A] truncate max-w-[160px] sm:max-w-[240px]">
                  {user?.name || user?.email}
                </span>
                {user?.emailVerifiedAt && (
                  <Check className="w-3.5 h-3.5 stroke-[2.5] text-emerald-600 shrink-0" />
                )}
              </div>
            )}
          </div>

          <Link
            href={isAuthenticated ? '/dashboard' : '/'}
            className="hidden lg:inline-flex items-center gap-1.5 text-[13.5px] font-normal text-[#52525B] hover:text-[#0A0A0A] transition-colors"
            title={isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>{isAuthenticated ? 'Dashboard' : 'Back to home'}</span>
          </Link>
        </div>

        {/* Centered Billing & Payment Container */}
        <div className="flex-1 px-5 pb-10 pt-2 sm:px-8 lg:px-14 xl:px-16 lg:pb-12 flex items-center justify-center">
          <div className="w-full max-w-[440px] space-y-6 text-left">
            {/* Email Verification Warning Alert Gate */}
            {isAuthenticated && !user?.emailVerifiedAt && (
              <div className="w-full bg-amber-50 border border-amber-200 rounded-[4px] p-4 sm:p-5 text-amber-900 space-y-3">
                <div className="flex items-center gap-2 font-medium text-[14px] text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Action Required: Email Verification</span>
                </div>
                <p className="text-[13px] text-amber-800 leading-relaxed">
                  Before purchasing, RBI/tax compliance requires a verified email address. We sent a
                  verification code to{' '}
                  <strong className="font-medium text-amber-950">{user?.email}</strong>.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link
                    href={
                      user?.email
                        ? `/verify-email?email=${encodeURIComponent(user.email)}`
                        : '/verify-email'
                    }
                    className="h-9 px-3.5 bg-[#0A0A0A] hover:bg-neutral-800 text-white font-medium text-[12.5px] rounded-[4px] transition-colors flex items-center justify-center cursor-pointer"
                  >
                    Enter 6-Digit OTP
                  </Link>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendingVerification}
                    className="h-9 px-3 bg-white hover:bg-neutral-50 text-[#0A0A0A] border border-black/15 font-medium text-[12.5px] rounded-[4px] transition-colors flex items-center cursor-pointer disabled:opacity-60"
                  >
                    {resendingVerification ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <MailCheck className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Resend Email
                  </button>
                  <button
                    type="button"
                    onClick={handleCheckVerification}
                    disabled={checkingVerification}
                    className="h-9 px-3 bg-white hover:bg-neutral-50 text-[#0A0A0A] border border-black/15 font-medium text-[12.5px] rounded-[4px] transition-colors flex items-center cursor-pointer disabled:opacity-60"
                  >
                    {checkingVerification ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    I&apos;ve Verified · Refresh
                  </button>
                </div>
              </div>
            )}

            {/* Billing Headline */}
            <div className="space-y-1.5">
              <h1 className="text-[26px] sm:text-[32px] font-medium text-[#0A0A0A] tracking-[-0.025em] leading-[1.12]">
                Billing details.
              </h1>
              <p className="text-[14px] text-[#52525B] leading-relaxed">
                Enter your contact and tax invoice information.
              </p>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="checkout-first-name"
                    className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                  >
                    First Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="checkout-first-name"
                    type="text"
                    required
                    placeholder="Ramesh"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full h-11 px-3.5 bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-last-name"
                    className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                  >
                    Last Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="checkout-last-name"
                    type="text"
                    required
                    placeholder="Kumar"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full h-11 px-3.5 bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA]"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="checkout-email"
                  className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                >
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    readOnly={isAuthenticated}
                    tabIndex={isAuthenticated ? -1 : undefined}
                    placeholder="engineer@plant.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full h-11 px-3.5 border border-black/15 rounded-[4px] text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors ${
                      isAuthenticated
                        ? 'bg-[#FAFAFA] text-[#71717A] cursor-not-allowed select-none pr-10'
                        : 'bg-white hover:border-black/35 focus:border-[#0033FF] text-[#0A0A0A] placeholder:text-[#A1A1AA]'
                    }`}
                  />
                  {isAuthenticated && user?.emailVerifiedAt && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <Check className="w-4 h-4 stroke-[2.5] text-emerald-600" />
                    </div>
                  )}
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="checkout-phone"
                  className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                >
                  Phone Number <span className="text-rose-600">*</span>
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3.5 bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] tabular-nums font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA]"
                />
              </div>

              {/* Company GSTIN */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="checkout-gstin"
                    className="uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block"
                  >
                    Company GSTIN
                  </label>
                  <span className="text-[11.5px] text-[#71717A]">Optional</span>
                </div>
                <input
                  id="checkout-gstin"
                  type="text"
                  placeholder="22AAAAA0000A1Z5"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full h-11 px-3.5 bg-white border border-black/15 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] uppercase tracking-[0.02em] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA]"
                />
              </div>
            </div>

            {/* Error Alert Banner */}
            {checkoutError && (
              <div
                role="alert"
                className="p-3.5 rounded-[4px] bg-rose-50 border border-rose-200 text-rose-700 text-[13.5px] font-normal text-center"
              >
                <span>{checkoutError}</span>
              </div>
            )}

            {/* Primary Checkout CTA */}
            <div className="pt-1">
              {!isAuthenticated ? (
                <Link
                  href="/login?redirect=/checkout"
                  className="w-full h-11 sm:h-12 px-6 bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] rounded-[5px] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer select-none"
                >
                  <span>Log in to checkout</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                </Link>
              ) : !user?.emailVerifiedAt ? (
                <button
                  type="button"
                  disabled
                  className="w-full h-11 sm:h-12 px-6 bg-neutral-100 text-[#71717A] font-medium text-[13.5px] uppercase tracking-[0.04em] rounded-[5px] opacity-80 cursor-not-allowed flex items-center justify-center text-center select-none border border-black/10"
                >
                  Verify email to enable payment
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  disabled={quoteLoading || isSubmitting}
                  className="w-full h-11 sm:h-12 px-6 bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] rounded-[5px] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer select-none"
                >
                  {isSubmitting || quoteLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Processing</span>
                    </>
                  ) : (
                    <>
                      <span>Proceed to pay</span>
                      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Payment Methods & Security Guarantee */}
            <div className="border-t border-black/15 pt-5 flex flex-col items-center gap-3.5 text-center select-none">
              <div className="flex items-center justify-center gap-1.5 text-[#71717A] text-[12.5px] font-medium">
                <span>Secured by</span>
                <RazorpayLogo className="h-4 w-auto" />
              </div>

              <p className="text-[11.5px] text-[#71717A] font-normal leading-none">
                Accepted payment methods
              </p>

              <div className="mt-1 flex items-center justify-center gap-6 sm:gap-7 flex-nowrap">
                <div
                  title="Google Pay (GPay)"
                  className="shrink-0 flex items-center justify-center translate-x-1.5"
                >
                  <GPayLogo className="h-5 sm:h-[22px] w-auto" />
                </div>
                <div title="Visa" className="shrink-0 flex items-center justify-center">
                  <VisaLogo className="h-4 sm:h-[18px] w-auto" />
                </div>
                <div title="Mastercard" className="shrink-0 flex items-center justify-center">
                  <MastercardLogo className="h-5 sm:h-[22px] w-auto" />
                </div>
                <div title="Paytm" className="shrink-0 flex items-center justify-center">
                  <PaytmLogo className="h-4 sm:h-[18px] w-auto" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Success Popup Modal */}
      <PaymentSuccessModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        status={paymentModalStatus}
        data={paymentSuccessData}
        onDownloadInvoice={paymentSuccessData?.invoiceDbId ? handleDownloadInvoiceModal : undefined}
        downloadingInvoice={downloadingInvoice}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutContent />
    </Suspense>
  );
}
