'use client';

import React, { useEffect, useState, useCallback, useMemo, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { apiClient, ApiError, getAccessToken } from '../../lib/api-client';
import { formatDisplayOrderId } from '../../lib/order';
import { siteConfig } from '../../config/site';
import { useToast } from '../../components/ui';
import { UserAvatar } from '../../components/ui/user-avatar';
import {
  User as UserIcon,
  Menu,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Download,
  Loader2,
  Eye,
  EyeOff,
  Lock,
  ArrowLeft,
  ArrowRight,
  Layers,
  Files,
  IndianRupee,
  Settings,
  ExternalLink,
} from 'lucide-react';
import {
  HydraulicCalculator,
  type CalculatorSection,
} from '../../components/calculator/HydraulicCalculator';

export type DashboardTab =
  'courses' | 'certificates' | 'calculator' | 'symbols' | 'profile' | 'orders';

interface EnrolledCourse {
  product: {
    id: string;
    slug: string;
    title: string;
    description?: string | null;
    thumbnailUrl: string | null;
    totalVideos?: number;
    totalDurationSeconds?: number;
  };
  entitlement: {
    id: string;
    status: string;
    startsAt: string;
    expiresAt: string | null;
    remainingDays: number | null;
    isLifetime: boolean;
  };
  progress: {
    totalLessons: number;
    completedLessons: number;
    percentComplete: number;
    totalDurationSeconds?: number;
  };
  nextLesson?: {
    lessonId: string;
    title: string;
  } | null;
}

interface OrderHistoryItem {
  id: string;
  orderNumber?: string;
  status: string;
  totalPaise?: number;
  amountPaise?: number;
  subtotalPaise?: number;
  currency: string;
  createdAt: string;
  product: {
    title: string;
    slug: string;
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
    totalPaise?: number;
  } | null;
  payments?: Array<{
    id: string;
    amountPaise: number;
    status: string;
  }>;
}

interface CertificateItem {
  id: string;
  certificateNumber: string;
  productId: string;
  courseSlug: string;
  courseTitle: string;
  recipientName: string;
  instructorName: string;
  totalLessons: number;
  totalDurationSecs: number;
  issuedAt: string;
  verifyPath: string;
  verifyUrl: string;
}

function CloseBarsProgressBar({ percent = 0 }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div
      className="w-full flex items-center gap-2.5 select-none"
      aria-label={`Course progress: ${clamped}%`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* Percentage on Left Side Only */}
      <span className="text-white font-medium text-[12.5px] tabular-nums leading-none shrink-0 select-none">
        {clamped}%
      </span>

      {/* Sleek Progress Bar Track */}
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-white rounded-full transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

function TbLogout2({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 8v-2a2 2 0 0 1 2 -2h7a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-7a2 2 0 0 1 -2 -2v-2" />
      <path d="M15 12h-12l3 -3" />
      <path d="M6 15l-3 -3" />
    </svg>
  );
}

function StudentDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isLoading: authLoading, refreshUser, logout } = useAuth();
  const { error: toastError, success: toastSuccess } = useToast();

  const VALID_TABS: DashboardTab[] = [
    'courses',
    'certificates',
    'calculator',
    'symbols',
    'profile',
    'orders',
  ];

  const tabParam = searchParams.get('tab');
  const isPreviewUnlocked = searchParams.get('preview_unlocked') === 'true';
  const [activeTab, setActiveTab] = useState<DashboardTab>(() => {
    if (tabParam === 'tools') return 'calculator';
    if (tabParam && VALID_TABS.includes(tabParam as DashboardTab)) return tabParam as DashboardTab;
    return isPreviewUnlocked ? 'certificates' : 'courses';
  });

  const [activeCalculatorSection, setActiveCalculatorSection] = useState<CalculatorSection>(() => {
    const calcParam = searchParams.get('calc') as CalculatorSection | null;
    if (calcParam && ['cylinder', 'motor', 'pump', 'pressure-drop', 'piping'].includes(calcParam)) {
      return calcParam;
    }
    return 'cylinder';
  });

  useEffect(() => {
    const tab = searchParams.get('tab');
    const calc = searchParams.get('calc') as CalculatorSection | null;
    if (calc && ['cylinder', 'motor', 'pump', 'pressure-drop', 'piping'].includes(calc)) {
      setActiveCalculatorSection(calc);
    }
    const preview = searchParams.get('preview_unlocked') === 'true';
    if (tab === 'tools') {
      setActiveTab('calculator');
    } else if (tab && VALID_TABS.includes(tab as DashboardTab)) {
      setActiveTab(tab as DashboardTab);
    } else if (preview) {
      setActiveTab('certificates');
    }
  }, [searchParams]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const isTouchDraggingRef = useRef(false);

  const handleMobileNavTouchStart = useCallback((e: React.TouchEvent) => {
    const firstTouch = e.touches[0];
    if (firstTouch) {
      touchStartPosRef.current = {
        x: firstTouch.clientX,
        y: firstTouch.clientY,
      };
      isTouchDraggingRef.current = false;
    }
  }, []);

  const handleMobileNavTouchMove = useCallback((e: React.TouchEvent) => {
    const firstTouch = e.touches[0];
    if (!touchStartPosRef.current || !firstTouch) return;
    const deltaX = Math.abs(firstTouch.clientX - touchStartPosRef.current.x);
    const deltaY = Math.abs(firstTouch.clientY - touchStartPosRef.current.y);
    if (deltaX > 8 || deltaY > 8) {
      isTouchDraggingRef.current = true;
    }
  }, []);

  const handleMobileNavTouchEnd = useCallback(() => {
    setTimeout(() => {
      isTouchDraggingRef.current = false;
      touchStartPosRef.current = null;
    }, 120);
  }, []);

  const handleMobileNavClickCapture = useCallback((e: React.MouseEvent) => {
    if (isTouchDraggingRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  // Courses state
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);

  // Handler for selecting a specific calculator sub-section
  const handleCalculatorSubSectionChange = useCallback((subSection: CalculatorSection) => {
    if (isTouchDraggingRef.current) return;
    setActiveTab('calculator');
    setActiveCalculatorSection(subSection);
    setIsMobileMenuOpen(false);

    const url = new URL(window.location.href);
    url.searchParams.set('tab', 'calculator');
    url.searchParams.set('calc', subSection);
    window.history.replaceState({}, '', url.toString());
  }, []);

  // Sync tab with URL query parameter
  const handleTabChange = useCallback(
    (newTab: DashboardTab) => {
      if (isTouchDraggingRef.current) return;
      setActiveTab(newTab);
      setIsMobileMenuOpen(false);
      const url = new URL(window.location.href);
      url.searchParams.set('tab', newTab);
      if (newTab === 'calculator') {
        url.searchParams.set('calc', activeCalculatorSection);
      } else {
        url.searchParams.delete('calc');
      }
      window.history.replaceState({}, '', url.toString());
    },
    [activeCalculatorSection],
  );

  // Profile state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Orders state
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);

  // Certificates state
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [certificatesLoaded, setCertificatesLoaded] = useState(false);
  const [downloadingCertId, setDownloadingCertId] = useState<string | null>(null);

  const handleDownloadCertificate = async (certId: string, certificateNumber: string) => {
    if (certId.startsWith('demo-')) {
      toastError(
        'Preview Mode',
        'Complete at least 90% of your enrolled course lessons to generate your official PDF certificate.',
      );
      return;
    }

    try {
      setDownloadingCertId(certId);
      const token = getAccessToken();
      const certUrl = `${siteConfig.urls.api}/api/v1/certificates/${certId}/download`;

      const res = await fetch(certUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Could not download certificate PDF');
      }

      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `HydroBasics-Certificate-${certificateNumber.replace(/[^A-Za-z0-9_-]/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      toastError(
        'Download Failed',
        err instanceof Error ? err.message : 'Unable to download certificate PDF right now.',
      );
    } finally {
      setDownloadingCertId(null);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string, invoiceNumber?: string) => {
    try {
      setDownloadingInvoiceId(invoiceId);
      const token = getAccessToken();
      const invoiceUrl = `${siteConfig.urls.api}/api/v1/invoices/${invoiceId}/download${token ? `?token=${encodeURIComponent(token)}` : ''}`;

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
      link.download = `Invoice-${(invoiceNumber || 'Receipt').replace(/[\/\\]/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Invoice download failed:', err);
      const token = getAccessToken();
      const fallbackUrl = `${siteConfig.urls.api}/api/v1/invoices/${invoiceId}/download${token ? `?token=${encodeURIComponent(token)}` : ''}`;
      window.open(fallbackUrl, '_blank');
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/dashboard');
      return;
    }
    if (user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [authLoading, isAuthenticated, user, router]);

  // Sync user profile fields
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  // Fetch Courses
  const fetchMyCourses = useCallback(async () => {
    setCoursesLoading(true);
    setCoursesError(null);
    try {
      const res = await apiClient<EnrolledCourse[]>('/me/courses');
      setCourses(res);
    } catch (err: unknown) {
      if (
        (err instanceof ApiError && (err.status === 401 || err.status === 403)) ||
        (err instanceof Error &&
          (err.message.toLowerCase().includes('authentication') ||
            err.message.toLowerCase().includes('token') ||
            err.message.toLowerCase().includes('session') ||
            err.message.toLowerCase().includes('unauthorized')))
      ) {
        await logout();
        router.push('/login?redirect=/dashboard&message=session-expired');
        return;
      }
      setCoursesError(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setCoursesLoading(false);
    }
  }, [logout, router]);

  // Fetch Orders
  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const data = await apiClient<OrderHistoryItem[]>('/orders');
      setOrders(data);
    } catch (err: unknown) {
      toastError('Failed to load orders', err instanceof Error ? err.message : 'Error');
    } finally {
      setOrdersLoading(false);
    }
  }, [toastError]);

  // Fetch Certificates
  const loadCertificates = useCallback(async () => {
    setCertificatesLoading(true);
    try {
      const data = await apiClient<CertificateItem[]>('/certificates');
      setCertificates(data);
    } catch (err: unknown) {
      console.error('Failed to load certificates:', err);
    } finally {
      setCertificatesLoading(false);
      setCertificatesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyCourses();
    }
  }, [isAuthenticated, fetchMyCourses]);

  useEffect(() => {
    if (isAuthenticated) {
      if (activeTab === 'orders' && orders.length === 0) {
        loadOrders();
      }
      if (activeTab === 'certificates' && !certificatesLoaded) {
        loadCertificates();
      }
    }
  }, [activeTab, isAuthenticated, orders.length, loadOrders, certificatesLoaded, loadCertificates]);

  // Profile save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      await apiClient('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim() || undefined,
          phone: phone.trim() || undefined,
        }),
      });
      await refreshUser();
      toastSuccess('Profile Updated', 'Your profile details have been saved.');
    } catch (err: unknown) {
      toastError('Update Failed', err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  // Change password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters long');
      return;
    }

    setPasswordSaving(true);
    try {
      await apiClient('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toastSuccess('Password Changed', 'Password updated successfully. Please log in again.');
      await logout();
      router.push('/login?message=password-changed');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to change password';
      setPasswordError(msg);
      toastError('Password Change Failed', msg);
    } finally {
      setPasswordSaving(false);
    }
  };

  // Resend verification
  const handleResendVerification = async () => {
    setResendingVerification(true);
    try {
      await apiClient('/auth/resend-verification', { method: 'POST' });
      toastSuccess('Verification Sent', 'Please check your inbox for the code.');
    } catch (err: unknown) {
      toastError('Error', err instanceof Error ? err.message : 'Could not send verification email');
    } finally {
      setResendingVerification(false);
    }
  };

  // Displayed certificates: real backend certificates, or preview sample when preview_unlocked=true
  const displayedCertificates = useMemo<CertificateItem[]>(() => {
    if (certificates.length > 0) {
      return certificates;
    }
    if (isPreviewUnlocked) {
      const firstCourse = courses[0]?.product;
      return [
        {
          id: 'demo-unlocked-cert',
          certificateNumber: `HB-${new Date().getFullYear()}-SAMPLE`,
          productId: firstCourse?.id || 'demo-unlocked-course',
          courseSlug: firstCourse?.slug || 'hydraulic-system-basics',
          courseTitle: firstCourse?.title || 'Hydraulic System Basics',
          recipientName: user?.name || 'Student Name',
          instructorName: siteConfig.instructor.name,
          totalLessons: courses[0]?.progress?.totalLessons || 60,
          totalDurationSecs: 0,
          issuedAt: new Date().toISOString(),
          verifyPath: `/verify/HB-${new Date().getFullYear()}-SAMPLE`,
          verifyUrl: `${siteConfig.urls.app}/verify/HB-${new Date().getFullYear()}-SAMPLE`,
        },
      ];
    }
    return [];
  }, [certificates, isPreviewUnlocked, courses, user?.name]);

  const mainNavTabs: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number | string }>;
  }[] = [
    { id: 'courses', label: 'Courses', icon: Layers },
    { id: 'certificates', label: 'Credentials', icon: Files },
  ];

  const profileNavTabs: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number | string }>;
  }[] = [
    { id: 'profile', label: 'Settings', icon: Settings },
    { id: 'orders', label: 'Payments', icon: IndianRupee },
  ];

  const studentFirstName = useMemo(() => {
    if (!user?.name) return 'ENGINEER';
    const first = user.name.trim().split(' ')[0] ?? '';
    return first ? first.toUpperCase() : 'ENGINEER';
  }, [user?.name]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 17 || hour < 4) {
      return {
        title: `Long day, ${studentFirstName}?`,
        subtitle: 'One last push before calling it a day.',
      };
    }
    if (hour >= 4 && hour < 12) {
      return {
        title: `Good morning, ${studentFirstName}!`,
        subtitle: 'Ready to master industrial hydraulic systems today?',
      };
    }
    return {
      title: `Welcome back, ${studentFirstName}!`,
      subtitle: 'Keep up the momentum in your hydraulic engineering training.',
    };
  }, [studentFirstName]);

  const navTabs = [...mainNavTabs, ...profileNavTabs];

  return (
    <div className="fixed inset-0 w-full h-[100dvh] max-h-[100dvh] bg-black text-white p-2.5 sm:p-3 overflow-hidden font-satoshi select-none z-10 flex gap-1.5">
      {/* ============================================================== */}
      {/* 0. LEFT STRIP: USER AVATAR (top) + LOG OUT (bottom)            */}
      {/* ============================================================== */}
      <aside className="hidden md:flex w-[72px] shrink-0 h-full bg-[#101012] rounded-xl flex-col items-center justify-between py-4">
        <button
          type="button"
          onClick={() => handleTabChange('profile')}
          title={user?.name ? `${user.name} — Settings` : 'Settings'}
          aria-label="Open account settings"
          className="rounded-full cursor-pointer transition-opacity hover:opacity-85 focus:outline-none"
        >
          <UserAvatar
            seed={user?.id || user?.email || user?.name}
            avatarUrl={user?.avatarUrl}
            name={user?.name}
            size={38}
          />
        </button>

        <button
          type="button"
          onClick={() => logout()}
          title="Log out"
          aria-label="Log out"
          className="w-10 h-10 rounded-[8px] flex items-center justify-center text-[#c2c4cc] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
        >
          <TbLogout2 className="w-[21px] h-[21px]" />
        </button>
      </aside>

      <div className="flex-1 min-w-0 h-full flex flex-col md:flex-row gap-1.5">
        {/* ============================================================== */}
        {/* 1. SIDEBAR: BRAND HEADER + BORDERED TAB ROWS                   */}
        {/* ============================================================== */}
        <aside className="w-full shrink-0 md:flex-none md:w-60 lg:w-64 md:h-full md:shrink-0 bg-[#101012] rounded-xl flex flex-col overflow-hidden font-satoshi">
          {/* Header: Brand Logo + Back to Home + Mobile Sandwich Button */}
          <div className="px-4 h-[60px] flex items-center justify-between shrink-0 border-b border-white/[0.08]">
            <Link
              href="/"
              className="font-reddit flex flex-col -space-y-0.5 leading-[0.92] text-white hover:text-white/80 transition-colors select-none"
              title="HYDRO BASICS Home"
            >
              <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.04em] uppercase">
                HYDRO
              </span>
              <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.04em] uppercase">
                BASICS
              </span>
            </Link>
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[13px] text-[#c2c4cc]/70 hover:text-white transition-colors"
                title="Back to Home"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Home</span>
              </Link>

              {/* Sandwich Toggle Button (Mobile only) */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
                aria-expanded={isMobileMenuOpen}
                className="md:hidden w-8 h-8 relative flex items-center justify-center text-[#c2c4cc] hover:text-white hover:bg-white/[0.06] rounded-[5px] transition-colors cursor-pointer select-none"
              >
                <Menu
                  className={`w-4 h-4 stroke-[2] absolute transition-all duration-200 ${
                    isMobileMenuOpen
                      ? 'opacity-0 rotate-90 scale-75'
                      : 'opacity-100 rotate-0 scale-100'
                  }`}
                />
                <X
                  className={`w-4 h-4 stroke-[2] absolute transition-all duration-200 ${
                    isMobileMenuOpen
                      ? 'opacity-100 rotate-0 scale-100'
                      : 'opacity-0 -rotate-90 scale-75'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Tab rows — desktop always visible, mobile toggled by sandwich button */}
          <nav
            aria-label="Student Navigation"
            onTouchStart={handleMobileNavTouchStart}
            onTouchMove={handleMobileNavTouchMove}
            onTouchEnd={handleMobileNavTouchEnd}
            onTouchCancel={handleMobileNavTouchEnd}
            onClickCapture={handleMobileNavClickCapture}
            className={`${
              isMobileMenuOpen ? 'flex' : 'hidden'
            } md:flex flex-col flex-1 overflow-y-auto custom-scrollbar select-none [-webkit-tap-highlight-color:transparent]`}
          >
            {navTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left px-5 py-[13px] text-[14.5px] font-[470] border-b border-white/[0.08] transition-colors cursor-pointer select-none [-webkit-tap-highlight-color:transparent] ${
                    isActive
                      ? 'bg-[#1f2023] text-white'
                      : 'text-[#c2c4cc] hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-left px-5 py-[13px] text-[14.5px] font-[470] text-emerald-400 border-b border-white/[0.08] hover:bg-emerald-500/10 transition-colors cursor-pointer select-none"
              >
                Admin Console
              </Link>
            )}

            {/* Mobile-only Log Out row (desktop uses the icon in the left strip) */}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                logout();
              }}
              className="md:hidden w-full text-left px-5 py-[13px] text-[14.5px] font-[470] text-[#c2c4cc] border-b border-white/[0.08] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer select-none"
            >
              Log Out
            </button>

            {/*
              TEMPORARILY HIDDEN — Tools section (Calculator + Symbols).
              The tab content below (activeTab === 'calculator' / 'symbols') and all
              calculator state/handlers are intact; restore these rows to re-enable:

              <button onClick={() => handleTabChange('calculator')}>Calculator</button>
              <button onClick={() => handleTabChange('symbols')}>Symbols</button>
            */}
          </nav>
        </aside>

        {/* ============================================================== */}
        {/* 2. RIGHT WORKSPACE: CONTENT                                    */}
        {/* ============================================================== */}
        <main className="w-full flex-1 min-h-0 md:h-full md:min-w-0 bg-[#101012] rounded-xl flex flex-col overflow-hidden relative">
          {/* Scrollable Tab Content Workspace */}
          <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8 md:px-9 md:pt-7 md:pb-9">
            <div className="w-full max-w-5xl space-y-6 text-left">
              {/* TAB 1: COURSES */}
              {activeTab === 'courses' && (
                <div className="space-y-6 text-left">
                  {/* Welcome Header */}
                  <div className="text-left">
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-white tracking-[-0.02em] leading-tight">
                      {greeting.title}
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#c2c4cc] mt-1 font-normal">
                      {greeting.subtitle}
                    </p>
                  </div>

                  {/* Error Notice */}
                  {coursesError && (
                    <div className="p-3.5 rounded-[6px] bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[13px] sm:text-[13.5px] font-normal flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" strokeWidth={1.75} />
                      <span>{coursesError}</span>
                    </div>
                  )}

                  {/* Courses Loading Skeleton */}
                  {(coursesLoading || authLoading) && courses.length === 0 ? (
                    <div className="relative w-full md:w-fit max-w-full bg-[#151518] border border-white/[0.08] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 animate-pulse select-none">
                      {/* Desktop Status Badge Placeholder */}
                      <div className="hidden md:block absolute top-5 right-5 h-5 w-16 bg-white/[0.08] rounded-[4px] shrink-0" />

                      {/* Course Thumbnail Skeleton */}
                      <div className="w-full aspect-square md:w-[135px] md:h-[135px] bg-white/[0.06] border border-white/[0.08] rounded-lg shrink-0 self-start" />

                      {/* Course Content Details Skeleton */}
                      <div className="w-full md:w-[530px] max-w-full flex-1 flex flex-col justify-start gap-3.5 min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-3 md:pr-20">
                            <div className="h-6 w-44 sm:w-52 bg-white/[0.1] rounded-[4px]" />
                            <div className="md:hidden h-5 w-16 bg-white/[0.08] rounded-[4px] shrink-0" />
                          </div>
                          <div className="h-4 w-full bg-white/[0.06] rounded-[4px] mt-1.5 sm:mt-2" />
                        </div>

                        <div className="flex flex-col gap-3">
                          <div className="w-full flex items-center gap-2.5">
                            <div className="h-3 w-7 bg-white/[0.08] rounded shrink-0" />
                            <div className="flex-1 h-1.5 bg-white/[0.08] rounded-full" />
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <div className="h-9 sm:h-10 w-36 bg-white/[0.12] rounded-lg" />
                            <div className="h-9 sm:h-10 w-32 bg-white/[0.05] border border-white/[0.08] rounded-lg" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : courses.length === 0 && !coursesError ? (
                    <div className="relative w-fit max-w-full bg-[#151518] border border-white/[0.08] rounded-xl p-5 sm:p-6 text-left space-y-4 select-none">
                      <div className="space-y-1.5">
                        <h2 className="text-[15px] sm:text-[16px] font-medium text-white tracking-[-0.01em]">
                          No active courses
                        </h2>
                        <p className="text-[13.5px] text-[#c2c4cc] leading-relaxed font-normal">
                          You are not currently enrolled in any courses. Explore our masterclass to
                          start learning.
                        </p>
                      </div>
                      <div className="inline-grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 w-full sm:w-auto">
                        <Link
                          href="/#pricing"
                          className="w-full inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-4 sm:px-5 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 font-medium text-[13px] sm:text-[13.5px] rounded-lg transition-colors select-none whitespace-nowrap"
                        >
                          <span>Explore Masterclass</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        </Link>
                        <Link
                          href="/learn/hydraulic-system-basics"
                          className="w-full inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-4 sm:px-5 bg-[#1b1c20] hover:bg-[#22242a] active:bg-[#282b32] text-[#c2c4cc] hover:text-white border border-white/[0.08] hover:border-white/[0.16] font-medium text-[13px] sm:text-[13.5px] rounded-lg transition-colors select-none whitespace-nowrap"
                        >
                          <span>Watch Preview</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        </Link>
                      </div>
                    </div>
                  ) : null}

                  {/* Courses List */}
                  {courses.length > 0 && (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      {courses.map((c) => {
                        const percent = Math.min(
                          100,
                          Math.max(0, Math.round(c.progress?.percentComplete ?? 0)),
                        );

                        return (
                          <div
                            key={c.product.id}
                            className="relative w-full md:w-fit max-w-full bg-[#151518] border border-white/[0.08] hover:border-white/[0.16] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 transition-colors duration-200 select-none"
                          >
                            {/* Desktop Active Status Badge */}
                            <span className="hidden md:inline-flex absolute top-5 right-5 px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-[4px] shrink-0 select-none z-10">
                              {c.entitlement?.status || 'ACTIVE'}
                            </span>

                            {/* Course Thumbnail */}
                            <div className="relative w-full aspect-square md:w-[135px] md:h-[135px] shrink-0 self-start rounded-lg overflow-hidden bg-black/40 border border-white/[0.08] flex items-center justify-center">
                              <img
                                src="/HYDRAULIC.png"
                                alt={c.product.title}
                                className="w-full h-full object-cover select-none"
                              />
                            </div>

                            {/* Course Content Details */}
                            <div className="flex-1 flex flex-col justify-start gap-3.5 min-w-0">
                              <div>
                                {/* Course Title with mobile status badge and desktop right padding */}
                                <div className="flex items-start justify-between gap-3 md:pr-20">
                                  <h2 className="text-[18px] sm:text-[20px] font-medium text-white tracking-[-0.015em] leading-snug">
                                    <Link
                                      href={`/learn/${c.product.slug}`}
                                      className="hover:text-white/80 transition-colors"
                                    >
                                      {c.product.title}
                                    </Link>
                                  </h2>
                                  <span className="md:hidden px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-[4px] shrink-0 select-none">
                                    {c.entitlement?.status || 'ACTIVE'}
                                  </span>
                                </div>

                                {/* Dynamic Course Description */}
                                <p className="text-[13px] sm:text-[13.5px] text-[#c2c4cc] leading-relaxed mt-1.5 font-normal line-clamp-2 md:line-clamp-none">
                                  {c.product.description &&
                                  !c.product.description.includes(
                                    'working principles of hydraulics',
                                  )
                                    ? c.product.description
                                    : 'Learn hydraulic systems, core components, and practical circuit design from the ground up.'}
                                </p>
                              </div>

                              {/* Progress Bar & Action Buttons */}
                              <div className="flex flex-col gap-3">
                                {/* Sleek Progress Bar */}
                                <div>
                                  <CloseBarsProgressBar percent={percent} />
                                </div>

                                {/* Action Buttons */}
                                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                                  <Link
                                    href={`/learn/${c.product.slug}`}
                                    aria-label={percent > 0 ? 'Resume Learning' : 'Start Learning'}
                                    className="h-9 sm:h-10 px-4 sm:px-5 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 font-medium text-[13px] sm:text-[13.5px] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors select-none"
                                  >
                                    <span>
                                      {percent > 0
                                        ? percent >= 90
                                          ? 'Review Course'
                                          : 'Resume Learning'
                                        : 'Start Learning'}
                                    </span>
                                    <ArrowRight
                                      className="w-3.5 h-3.5 shrink-0"
                                      strokeWidth={1.75}
                                    />
                                  </Link>
                                  <Link
                                    href={`/learn/${c.product.slug}`}
                                    className="h-9 sm:h-10 px-4 sm:px-5 bg-[#1b1c20] hover:bg-[#22242a] active:bg-[#282b32] text-[#c2c4cc] hover:text-white border border-white/[0.08] hover:border-white/[0.16] font-medium text-[13px] sm:text-[13.5px] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors select-none"
                                  >
                                    <span>View Syllabus</span>
                                    <ArrowRight
                                      className="w-3.5 h-3.5 shrink-0"
                                      strokeWidth={1.75}
                                    />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CREDENTIALS */}
              {activeTab === 'certificates' && (
                <div className="space-y-6 text-left">
                  <div className="text-left">
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-white tracking-[-0.02em] leading-tight">
                      Credentials
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#c2c4cc] mt-1 font-normal">
                      Official verified credentials of completion signed by instructor.
                    </p>
                  </div>

                  {certificatesLoading && !certificatesLoaded ? (
                    <div className="w-full max-w-[680px] bg-[#151518] border border-white/[0.08] rounded-xl p-5 animate-pulse flex flex-col md:flex-row gap-5">
                      <div className="w-full md:w-[190px] aspect-[1.414/1] bg-white/[0.06] rounded-lg shrink-0" />
                      <div className="flex-1 space-y-3 py-1">
                        <div className="h-5 w-48 bg-white/[0.08] rounded" />
                        <div className="h-3.5 w-64 bg-white/[0.06] rounded" />
                        <div className="h-3.5 w-44 bg-white/[0.06] rounded" />
                        <div className="h-9 w-40 bg-white/[0.08] rounded-lg mt-4" />
                      </div>
                    </div>
                  ) : displayedCertificates.length === 0 ? (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      {/* Clean No-Credentials Card */}
                      <div className="relative w-fit max-w-full bg-[#151518] border border-white/[0.08] rounded-xl p-5 sm:p-6 text-left space-y-4 select-none">
                        <div className="space-y-1.5">
                          <h2 className="text-[15px] sm:text-[16px] font-medium text-white tracking-[-0.01em]">
                            No credentials earned yet
                          </h2>
                          <p className="text-[13.5px] text-[#c2c4cc] leading-relaxed font-normal">
                            Complete at least 90% of lessons in your enrolled course to unlock and
                            download your official verified PDF certificate.
                          </p>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => handleTabChange('courses')}
                            className="h-9 sm:h-10 px-4 sm:px-5 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 font-medium text-[13px] sm:text-[13.5px] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none"
                          >
                            <span>Go to My Courses</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      {displayedCertificates.map((cert) => {
                        const isDownloading = downloadingCertId === cert.id;
                        const issuedDateFormatted = new Date(cert.issuedAt).toLocaleDateString(
                          'en-IN',
                          { day: '2-digit', month: 'short', year: 'numeric' },
                        );

                        return (
                          <div
                            key={cert.id}
                            className="relative w-full md:w-fit max-w-full bg-[#151518] border border-white/[0.08] hover:border-white/[0.16] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 transition-colors duration-200 select-none"
                          >
                            {/* Desktop Verified Badge */}
                            <span className="hidden md:inline-flex absolute top-5 right-5 px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-[4px] shrink-0 select-none z-10">
                              VERIFIED
                            </span>

                            {/* Swiss White Miniature Certificate Preview Graphic */}
                            <div className="relative w-full aspect-[1.414/1] md:w-[196px] md:h-[138px] shrink-0 self-start rounded-[6px] overflow-hidden bg-white border border-white/20 p-2 shadow-sm">
                              <div className="w-full h-full border border-[#0A0A0A] p-[3px]">
                                <div className="w-full h-full border border-[#D4D4D8] px-2.5 py-2 flex flex-col justify-between text-[#0A0A0A]">
                                  {/* Mini Top Row */}
                                  <div className="flex items-center justify-between border-b border-black/10 pb-1">
                                    <span className="font-reddit font-extrabold text-[7px] leading-[0.9] tracking-[-0.02em]">
                                      HYDRO
                                      <br />
                                      BASICS
                                    </span>
                                    <ShieldCheck
                                      className="w-3 h-3 text-[#0033FF]"
                                      strokeWidth={1.75}
                                    />
                                  </div>

                                  {/* Mini Center Body */}
                                  <div className="py-1 text-left">
                                    <p className="text-[6px] uppercase tracking-[0.14em] text-[#0033FF] font-semibold">
                                      CERTIFICATE OF COMPLETION
                                    </p>
                                    <p className="text-[10px] font-bold text-[#0A0A0A] truncate mt-0.5 leading-tight">
                                      {cert.recipientName}
                                    </p>
                                    <p className="text-[7.5px] text-[#52525B] truncate mt-0.5">
                                      {cert.courseTitle}
                                    </p>
                                  </div>

                                  {/* Mini Bottom Row */}
                                  <div className="flex items-center justify-between pt-1 border-t border-black/10 text-[6.5px] text-[#71717A] tabular-nums">
                                    <span className="truncate">{cert.certificateNumber}</span>
                                    <span className="text-emerald-700 font-semibold shrink-0">
                                      QR VERIFIED
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Credential Details & Actions */}
                            <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
                              <div>
                                {/* Title with mobile status badge and desktop right padding */}
                                <div className="flex items-start justify-between gap-3 md:pr-20">
                                  <h2 className="text-[18px] sm:text-[20px] font-medium text-white tracking-[-0.015em] leading-snug">
                                    <Link
                                      href={`/learn/${cert.courseSlug}`}
                                      className="hover:text-white/80 transition-colors"
                                    >
                                      {cert.courseTitle}
                                    </Link>
                                  </h2>
                                  <span className="md:hidden px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-[4px] shrink-0 select-none">
                                    VERIFIED
                                  </span>
                                </div>

                                {/* Credential Specifications */}
                                <div className="mt-2.5 space-y-1.5 text-[13px] sm:text-[13.5px] text-[#c2c4cc]">
                                  <p className="flex items-center gap-2">
                                    <span className="text-[#c2c4cc]/60 w-24 shrink-0">
                                      Certificate ID:
                                    </span>
                                    <span className="text-white font-mono text-[12.5px] select-text">
                                      {cert.certificateNumber}
                                    </span>
                                  </p>
                                  <p className="flex items-center gap-2">
                                    <span className="text-[#c2c4cc]/60 w-24 shrink-0">
                                      Instructor:
                                    </span>
                                    <span className="text-white font-medium">
                                      {cert.instructorName}
                                    </span>
                                  </p>
                                  <p className="flex items-center gap-2">
                                    <span className="text-[#c2c4cc]/60 w-24 shrink-0">
                                      Issued On:
                                    </span>
                                    <span className="text-emerald-400 font-medium flex items-center gap-1">
                                      <CheckCircle2
                                        className="w-3.5 h-3.5 shrink-0"
                                        strokeWidth={1.75}
                                      />
                                      {issuedDateFormatted}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="mt-4 pt-3 border-t border-white/[0.08] flex flex-wrap items-center gap-2.5 sm:gap-3">
                                <button
                                  type="button"
                                  disabled={isDownloading}
                                  onClick={() =>
                                    handleDownloadCertificate(cert.id, cert.certificateNumber)
                                  }
                                  className="h-9 sm:h-10 px-4 sm:px-5 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 disabled:opacity-60 font-medium text-[13px] sm:text-[13.5px] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none"
                                >
                                  {isDownloading ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                                  ) : (
                                    <Download className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                                  )}
                                  <span>
                                    {isDownloading ? 'Generating PDF...' : 'Download Certificate'}
                                  </span>
                                </button>
                                {!cert.id.startsWith('demo-') && (
                                  <Link
                                    href={cert.verifyPath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-9 sm:h-10 px-4 sm:px-5 bg-[#1b1c20] hover:bg-[#22242a] active:bg-[#282b32] text-[#c2c4cc] hover:text-white border border-white/[0.08] hover:border-white/[0.16] font-medium text-[13px] sm:text-[13.5px] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors select-none"
                                  >
                                    <span>Verify Link</span>
                                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                  </Link>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: HYDRAULIC SYSTEM CALCULATOR */}
              {activeTab === 'calculator' && (
                <HydraulicCalculator
                  activeSection={activeCalculatorSection}
                  onSectionChange={handleCalculatorSubSectionChange}
                />
              )}

              {/* TAB: HYDRAULIC SYMBOLS (COMING SOON) */}
              {activeTab === 'symbols' && (
                <div className="space-y-6 text-left">
                  <div className="text-left">
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-white tracking-[-0.02em] leading-tight">
                      Symbols
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#c2c4cc] mt-1 font-normal">
                      Standard ISO 1219 hydraulic circuit symbols library and schematic reference.
                    </p>
                  </div>

                  <div className="w-full flex flex-col gap-5 items-start text-left">
                    <div className="relative w-fit max-w-full bg-[#151518] border border-white/[0.08] rounded-xl p-5 sm:p-6 text-left space-y-4 select-none">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-[4px] shrink-0 select-none">
                          COMING SOON
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <h2 className="text-[15px] sm:text-[16px] font-medium text-white tracking-[-0.01em]">
                          Hydraulic Circuit Symbols
                        </h2>
                        <p className="text-[13.5px] text-[#c2c4cc] leading-relaxed font-normal max-w-md">
                          Coming soon. We are building the interactive ISO 1219 hydraulic symbols
                          library and schematic reading tools.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SETTINGS */}
              {activeTab === 'profile' && (
                <div className="space-y-6 text-left">
                  <div className="text-left">
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-white tracking-[-0.02em] leading-tight">
                      Settings
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#c2c4cc] mt-1 font-normal">
                      Manage your personal details, email verification, and security credentials.
                    </p>
                  </div>

                  {/* 2-Column Responsive Grid: Profile on Left, Password on Right */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-start w-full max-w-md lg:max-w-[740px]">
                    {/* Personal Details Card (Left) */}
                    <div className="relative w-full lg:max-w-[355px] bg-[#151518] border border-white/[0.08] rounded-xl overflow-hidden text-left select-none">
                      {/* Header */}
                      <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-white/[0.08] flex items-center gap-2.5 bg-white/[0.02]">
                        <UserIcon className="w-4 h-4 text-[#c2c4cc]" strokeWidth={1.75} />
                        <h2 className="text-[14.5px] sm:text-[15px] font-medium text-white">
                          Personal Information
                        </h2>
                      </div>

                      <div className="p-5 sm:p-6">
                        <form onSubmit={handleSaveProfile} className="space-y-4">
                          {/* Name Input */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-name"
                              className="text-[13px] font-medium text-[#c2c4cc] block"
                            >
                              Full Name
                            </label>
                            <input
                              id="profile-name"
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Your name"
                              className="w-full h-10 px-3.5 bg-[#101012] border border-white/[0.1] hover:border-white/[0.2] rounded-lg text-[14px] text-white placeholder:text-white/30 focus:border-white/40 outline-none focus:outline-none focus:ring-0 transition-colors"
                            />
                          </div>

                          {/* Email Address */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-email"
                              className="text-[13px] font-medium text-[#c2c4cc] block"
                            >
                              Email Address
                            </label>
                            <div className="relative">
                              <input
                                id="profile-email"
                                type="email"
                                readOnly
                                tabIndex={-1}
                                value={user?.email || ''}
                                className="w-full h-10 px-3.5 pr-10 bg-white/[0.03] border border-white/[0.08] rounded-lg text-[14px] text-[#c2c4cc]/60 cursor-not-allowed select-none focus:outline-none"
                              />
                              {user?.emailVerifiedAt && (
                                <div
                                  className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center text-emerald-400 select-none pointer-events-none"
                                  title="Verified"
                                >
                                  <Check className="w-4 h-4 stroke-[2.25]" />
                                </div>
                              )}
                            </div>
                            {!user?.emailVerifiedAt && (
                              <div className="flex items-center gap-3 pt-1">
                                <Link
                                  href={
                                    user?.email
                                      ? `/verify-email?email=${encodeURIComponent(user.email)}`
                                      : '/verify-email'
                                  }
                                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#337df6] hover:opacity-80 transition-opacity"
                                >
                                  <span className="underline underline-offset-[3px] decoration-[#337df6]/70">
                                    Enter 6-digit OTP
                                  </span>
                                  <ArrowRight className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                                </Link>
                                <button
                                  type="button"
                                  onClick={handleResendVerification}
                                  disabled={resendingVerification}
                                  className="text-[12.5px] font-medium text-[#c2c4cc] hover:text-white underline underline-offset-[3px] cursor-pointer disabled:opacity-50 transition-colors"
                                >
                                  {resendingVerification ? 'Sending' : 'Resend OTP'}
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Phone Input */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-phone"
                              className="text-[13px] font-medium text-[#c2c4cc] block"
                            >
                              Phone Number
                            </label>
                            <input
                              id="profile-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+91 98765 43210"
                              className="w-full h-10 px-3.5 bg-[#101012] border border-white/[0.1] hover:border-white/[0.2] rounded-lg text-[14px] tabular-nums text-white placeholder:text-white/30 focus:border-white/40 outline-none focus:outline-none focus:ring-0 transition-colors"
                            />
                          </div>

                          <div className="pt-2">
                            <button
                              type="submit"
                              disabled={profileSaving}
                              className="w-full h-10 px-4 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 font-medium text-[13.5px] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                              {profileSaving ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  <span>Saving</span>
                                </>
                              ) : (
                                <>
                                  <span>Save Profile</span>
                                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>

                    {/* Change Password Card (Right) */}
                    <div className="relative w-full lg:max-w-[355px] bg-[#151518] border border-white/[0.08] rounded-xl overflow-hidden text-left select-none">
                      {/* Header */}
                      <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-white/[0.08] flex items-center gap-2.5 bg-white/[0.02]">
                        <Lock className="w-4 h-4 text-[#c2c4cc]" strokeWidth={1.75} />
                        <h2 className="text-[14.5px] sm:text-[15px] font-medium text-white">
                          Security &amp; Password
                        </h2>
                      </div>

                      <div className="p-5 sm:p-6">
                        <form onSubmit={handleChangePassword} className="space-y-4">
                          {passwordError && (
                            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[12.5px] font-normal">
                              {passwordError}
                            </div>
                          )}

                          {/* Current Password */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-current-password"
                              className="text-[13px] font-medium text-[#c2c4cc] block"
                            >
                              Current Password
                            </label>
                            <div className="relative">
                              <input
                                id="profile-current-password"
                                type={showCurrentPassword ? 'text' : 'password'}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                                placeholder="Your current password"
                                className="w-full h-10 px-3.5 pr-10 bg-[#101012] border border-white/[0.1] hover:border-white/[0.2] rounded-lg text-[14px] text-white placeholder:text-white/30 focus:border-white/40 outline-none focus:outline-none focus:ring-0 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#c2c4cc]/60 hover:text-white p-1 cursor-pointer transition-colors"
                                aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                              >
                                {showCurrentPassword ? (
                                  <Eye className="w-4 h-4" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* New Password */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-new-password"
                              className="text-[13px] font-medium text-[#c2c4cc] block"
                            >
                              New Password
                            </label>
                            <div className="relative">
                              <input
                                id="profile-new-password"
                                type={showNewPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                placeholder="At least 8 characters"
                                className="w-full h-10 px-3.5 pr-10 bg-[#101012] border border-white/[0.1] hover:border-white/[0.2] rounded-lg text-[14px] text-white placeholder:text-white/30 focus:border-white/40 outline-none focus:outline-none focus:ring-0 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#c2c4cc]/60 hover:text-white p-1 cursor-pointer transition-colors"
                                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                              >
                                {showNewPassword ? (
                                  <Eye className="w-4 h-4" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Confirm Password */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-confirm-password"
                              className="text-[13px] font-medium text-[#c2c4cc] block"
                            >
                              Confirm New Password
                            </label>
                            <div className="relative">
                              <input
                                id="profile-confirm-password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                placeholder="Repeat new password"
                                className="w-full h-10 px-3.5 pr-10 bg-[#101012] border border-white/[0.1] hover:border-white/[0.2] rounded-lg text-[14px] text-white placeholder:text-white/30 focus:border-white/40 outline-none focus:outline-none focus:ring-0 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#c2c4cc]/60 hover:text-white p-1 cursor-pointer transition-colors"
                                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                              >
                                {showConfirmPassword ? (
                                  <Eye className="w-4 h-4" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="pt-2">
                            <button
                              type="submit"
                              disabled={passwordSaving}
                              className="w-full h-10 px-4 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 font-medium text-[13.5px] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                              {passwordSaving ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  <span>Updating</span>
                                </>
                              ) : (
                                <>
                                  <span>Update Password</span>
                                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: PAYMENTS */}
              {activeTab === 'orders' && (
                <div className="space-y-6 text-left">
                  <div className="text-left">
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-white tracking-[-0.02em] leading-tight">
                      Payments &amp; Invoices
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#c2c4cc] mt-1 font-normal">
                      Download official GST tax invoices in PDF format for company or personal
                      reimbursement.
                    </p>
                  </div>

                  {ordersLoading ? (
                    <div className="w-full flex flex-col items-start text-left">
                      <div className="relative w-full max-w-[520px] bg-[#151518] border border-white/[0.08] rounded-xl overflow-hidden animate-pulse select-none">
                        {/* Header Bar Skeleton */}
                        <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-white/[0.02]">
                          <div className="h-3.5 w-32 bg-white/[0.08] rounded" />
                          <div className="h-3.5 w-16 bg-white/[0.08] rounded" />
                        </div>

                        {/* Card Body Skeleton */}
                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div className="h-4 w-3/5 bg-white/[0.08] rounded" />
                          <div className="h-3 w-28 bg-white/[0.05] rounded" />
                        </div>
                      </div>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      <div className="relative w-fit max-w-full bg-[#151518] border border-white/[0.08] rounded-xl p-5 sm:p-6 text-left space-y-4 select-none">
                        <div className="space-y-1.5">
                          <h2 className="text-[15px] sm:text-[16px] font-medium text-white tracking-[-0.01em]">
                            No payment history yet
                          </h2>
                          <p className="text-[13.5px] text-[#c2c4cc] leading-relaxed font-normal">
                            Once you enroll in a course, your official GST tax invoices and payment
                            receipts will appear here.
                          </p>
                        </div>
                        <div>
                          <Link
                            href="/#pricing"
                            className="h-9 sm:h-10 px-4 sm:px-5 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 font-medium text-[13px] sm:text-[13.5px] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors select-none"
                          >
                            <span>Explore Masterclass</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      {orders.map((ord) => {
                        const amountFormatted = (
                          (ord.totalPaise ??
                            ord.amountPaise ??
                            ord.invoice?.totalPaise ??
                            ord.payments?.[0]?.amountPaise ??
                            0) / 100
                        ).toLocaleString('en-IN');

                        return (
                          <div
                            key={ord.id}
                            className="relative w-full max-w-[520px] bg-[#151518] border border-white/[0.08] hover:border-white/[0.16] rounded-xl overflow-hidden transition-colors duration-200 select-none text-left"
                          >
                            {/* Header Bar: Order reference, date, status, and total amount */}
                            <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-white/[0.02]">
                              {/* Order ID & Date */}
                              <div className="flex items-center gap-2 sm:gap-2.5 text-[12.5px] text-[#c2c4cc] min-w-0">
                                <span className="font-medium text-white tabular-nums tracking-tight">
                                  {formatDisplayOrderId(ord.orderNumber || ord.id)}
                                </span>
                                <span className="text-white/20">&bull;</span>
                                <span className="text-[#c2c4cc]/80 font-normal whitespace-nowrap">
                                  {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </span>
                              </div>

                              {/* Status Badge + Amount */}
                              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                                <span
                                  className={`px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase rounded-[4px] shrink-0 select-none ${
                                    ord.status === 'PAID'
                                      ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                                      : ord.status === 'FAILED'
                                        ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
                                        : 'text-[#c2c4cc] bg-white/[0.06] border border-white/[0.1]'
                                  }`}
                                >
                                  {ord.status === 'PAID' ? 'PAID' : ord.status}
                                </span>
                                <span className="font-medium text-[13px] sm:text-[14px] text-white tabular-nums whitespace-nowrap">
                                  ₹{amountFormatted}
                                </span>
                              </div>
                            </div>

                            {/* Card Body: Course title and action buttons */}
                            <div className="p-4 sm:p-5 space-y-4">
                              <div className="space-y-1 min-w-0">
                                <h2 className="text-[15px] sm:text-[16px] font-medium text-white leading-snug">
                                  {ord.product.title}
                                </h2>
                                <p className="text-[12.5px] text-[#c2c4cc]/80 font-normal">
                                  12 Months Access
                                </p>
                              </div>

                              {/* Actions: Download Invoice & Access Course */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 w-full">
                                {ord.invoice ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDownloadInvoice(
                                        ord.invoice!.id,
                                        ord.invoice!.invoiceNumber,
                                      )
                                    }
                                    disabled={downloadingInvoiceId === ord.invoice.id}
                                    className="h-9 sm:h-10 px-3 bg-[#1b1c20] hover:bg-[#22242a] active:bg-[#282b32] text-[#c2c4cc] hover:text-white border border-white/[0.08] hover:border-white/[0.16] font-medium text-[13px] sm:text-[13.5px] rounded-lg transition-colors inline-flex items-center justify-center gap-2 select-none cursor-pointer disabled:opacity-60"
                                  >
                                    {downloadingInvoiceId === ord.invoice.id ? (
                                      <Loader2 className="w-3.5 h-3.5 text-[#c2c4cc] animate-spin shrink-0" />
                                    ) : (
                                      <Download
                                        className="w-3.5 h-3.5 text-[#c2c4cc] shrink-0"
                                        strokeWidth={1.75}
                                      />
                                    )}
                                    <span className="truncate">
                                      {downloadingInvoiceId === ord.invoice.id
                                        ? 'Downloading'
                                        : 'Download Invoice'}
                                    </span>
                                  </button>
                                ) : (
                                  <div className="h-9 sm:h-10 px-3 bg-white/[0.03] text-[#c2c4cc]/60 border border-white/[0.08] font-medium text-[12.5px] rounded-lg inline-flex items-center justify-center text-center w-full select-none">
                                    <span className="truncate">Generating Invoice</span>
                                  </div>
                                )}

                                <Link
                                  href={`/learn/${ord.product.slug}`}
                                  className="h-9 sm:h-10 px-4 bg-white text-black hover:bg-neutral-200 active:bg-neutral-300 font-medium text-[13px] sm:text-[13.5px] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 text-center select-none"
                                >
                                  <span className="truncate">Go to Course</span>
                                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function DashboardShellSkeleton() {
  return (
    <div className="fixed inset-0 w-full h-[100dvh] max-h-[100dvh] bg-black text-white p-2.5 sm:p-3 overflow-hidden font-satoshi select-none z-10 flex gap-1.5">
      {/* Left Strip Skeleton */}
      <aside className="hidden md:flex w-[72px] shrink-0 h-full bg-[#101012] rounded-xl flex-col items-center justify-between py-4">
        <div className="w-[38px] h-[38px] rounded-full bg-white/[0.08] animate-pulse" />
        <div className="w-10 h-10 rounded-[8px] bg-white/[0.05]" />
      </aside>

      <div className="flex-1 min-w-0 h-full flex flex-col md:flex-row gap-1.5">
        {/* Sidebar Skeleton */}
        <aside className="w-full shrink-0 md:flex-none md:w-60 lg:w-64 md:h-full md:shrink-0 bg-[#101012] rounded-xl flex flex-col overflow-hidden font-satoshi">
          <div className="px-4 h-[60px] flex items-center justify-between shrink-0 border-b border-white/[0.08]">
            <div className="font-reddit flex flex-col -space-y-0.5 leading-[0.92] text-white select-none">
              <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.04em] uppercase">
                HYDRO
              </span>
              <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.04em] uppercase">
                BASICS
              </span>
            </div>
            <span className="text-[13px] text-[#c2c4cc]/70">Home</span>
          </div>
          <div className="hidden md:flex flex-col animate-pulse">
            {[84, 100, 72, 88].map((w) => (
              <div key={w} className="px-5 py-[13px] border-b border-white/[0.08]">
                <div className="h-3.5 bg-white/[0.08] rounded" style={{ width: w }} />
              </div>
            ))}
          </div>
        </aside>

        {/* Right Workspace Skeleton */}
        <main className="w-full flex-1 min-h-0 md:h-full md:min-w-0 bg-[#101012] rounded-xl flex flex-col overflow-hidden relative">
          <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8 md:px-9 md:pt-7 md:pb-9 space-y-6">
            <div className="space-y-2 animate-pulse">
              <div className="h-6 w-44 bg-white/[0.1] rounded-md" />
              <div className="h-3.5 w-60 bg-white/[0.06] rounded-md" />
            </div>

            <div className="relative w-full md:w-fit max-w-full bg-[#151518] border border-white/[0.08] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 animate-pulse select-none">
              <div className="hidden md:block absolute top-5 right-5 h-5 w-16 bg-white/[0.08] rounded-md shrink-0" />
              <div className="w-full aspect-square md:w-[135px] md:h-[135px] bg-white/[0.06] border border-white/[0.08] rounded-lg shrink-0 self-start" />

              <div className="w-full md:w-[530px] max-w-full flex-1 flex flex-col justify-start gap-3.5 min-w-0">
                <div>
                  <div className="flex items-start justify-between gap-3 md:pr-20">
                    <div className="h-6 w-44 sm:w-52 bg-white/[0.1] rounded-md" />
                    <div className="md:hidden h-5 w-16 bg-white/[0.08] rounded-md shrink-0" />
                  </div>
                  <div className="h-4 w-full bg-white/[0.06] rounded-md mt-1.5 sm:mt-2" />
                </div>

                <div className="flex flex-col gap-3">
                  <div className="w-full flex items-center gap-2">
                    <div className="h-3 w-7 bg-white/[0.08] rounded shrink-0" />
                    <div className="flex-1 h-1 sm:h-1.5 bg-white/[0.08] rounded-full" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <div className="h-9 sm:h-10 w-36 bg-white/[0.12] rounded-lg" />
                    <div className="h-9 sm:h-10 w-32 bg-white/[0.05] border border-white/[0.08] rounded-lg" />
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

export default function MyCoursesPage() {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <StudentDashboardContent />
    </Suspense>
  );
}
