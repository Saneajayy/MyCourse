'use client';

import React, { useEffect, useState, useCallback, useMemo, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { apiClient, ApiError, getAccessToken } from '../../lib/api-client';
import { formatDisplayOrderId } from '../../lib/order';
import { siteConfig } from '../../config/site';
import { useToast } from '../../components/ui';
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
  Sigma,
  LogOut,
  Layers,
  Files,
  IndianRupee,
  Settings,
  Award,
  ChevronDown,
  Shapes,
} from 'lucide-react';
import {
  HydraulicCalculator,
  CALCULATOR_SUB_SECTIONS,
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
      <span className="text-[#0A0A0A] font-medium text-[12.5px] tabular-nums leading-none shrink-0 select-none">
        {clamped}%
      </span>

      {/* Sleek Progress Bar Track */}
      <div className="flex-1 h-1.5 bg-black/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#0A0A0A] rounded-full transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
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
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  useEffect(() => {
    const tab = searchParams.get('tab');
    const calc = searchParams.get('calc') as CalculatorSection | null;
    if (calc && ['cylinder', 'motor', 'pump', 'pressure-drop', 'piping'].includes(calc)) {
      setActiveCalculatorSection(calc);
    }
    const preview = searchParams.get('preview_unlocked') === 'true';
    if (tab === 'tools') {
      setActiveTab('calculator');
      setIsCalculatorOpen(true);
    } else if (tab && VALID_TABS.includes(tab as DashboardTab)) {
      setActiveTab(tab as DashboardTab);
      if (tab === 'calculator') {
        setIsCalculatorOpen(true);
      }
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

  const desktopNavRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<{ [key in DashboardTab]?: HTMLButtonElement | null }>({});
  const [mounted, setMounted] = useState(false);
  const prevSectionRef = useRef<'main' | 'tool' | 'profile' | null>(null);
  const [slideEnabledSection, setSlideEnabledSection] = useState<
    'main' | 'tool' | 'profile' | null
  >(null);
  const [sectionIndicators, setSectionIndicators] = useState<{
    main: { top: number; height: number };
    tool: { top: number; height: number };
    profile: { top: number; height: number };
  }>({
    main: { top: 0, height: 0 },
    tool: { top: 0, height: 0 },
    profile: { top: 0, height: 0 },
  });

  const currentSection: 'main' | 'tool' | 'profile' =
    activeTab === 'courses' || activeTab === 'certificates'
      ? 'main'
      : activeTab === 'calculator' || activeTab === 'symbols'
        ? 'tool'
        : 'profile';

  useEffect(() => {
    setMounted(true);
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
    setIsCalculatorOpen(true);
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
      if (newTab === 'calculator') {
        setIsCalculatorOpen(true);
      }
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

  useEffect(() => {
    if (activeTab === 'calculator') {
      setIsCalculatorOpen(true);
    }
  }, [activeTab]);

  // Smoothly move highlight pill to active tab within its own section
  const updateIndicator = useCallback(() => {
    const isMainTab = activeTab === 'courses' || activeTab === 'certificates';
    const isToolTab = activeTab === 'calculator' || activeTab === 'symbols';

    const targetSection: 'main' | 'tool' | 'profile' = isMainTab
      ? 'main'
      : isToolTab
        ? 'tool'
        : 'profile';

    const activeEl = tabRefs.current[activeTab];
    if (!activeEl) return;

    const isSameSection = prevSectionRef.current === targetSection;

    if (targetSection === 'main') {
      setSectionIndicators((prev) => ({
        ...prev,
        main: { top: activeEl.offsetTop, height: activeEl.offsetHeight },
      }));
    } else if (targetSection === 'tool') {
      setSectionIndicators((prev) => ({
        ...prev,
        tool: { top: activeEl.offsetTop, height: activeEl.offsetHeight },
      }));
    } else if (targetSection === 'profile') {
      setSectionIndicators((prev) => ({
        ...prev,
        profile: { top: activeEl.offsetTop, height: activeEl.offsetHeight },
      }));
    }

    if (isSameSection) {
      setSlideEnabledSection(targetSection);
    } else {
      // Cross-section switch: immediately disable transition so the previous section doesn't leave a ghost shadow
      setSlideEnabledSection(null);
      requestAnimationFrame(() => {
        setSlideEnabledSection(targetSection);
      });
      prevSectionRef.current = targetSection;
    }
  }, [activeTab]);

  useEffect(() => {
    updateIndicator();
    const rafId = requestAnimationFrame(updateIndicator);
    const timer = setTimeout(updateIndicator, 310);
    window.addEventListener('resize', updateIndicator);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
      window.removeEventListener('resize', updateIndicator);
    };
  }, [updateIndicator, isCalculatorOpen, coursesLoading, authLoading]);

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
    }
  }, [activeTab, isAuthenticated, orders.length, loadOrders]);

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

  // Completed courses eligible for certificate (unlocks at >= 90% or with preview_unlocked=true)
  const completedCourses = useMemo(() => {
    if (courses.length > 0) {
      const realCompleted = courses.filter((c) => (c.progress?.percentComplete ?? 0) >= 90);
      if (realCompleted.length > 0 && !isPreviewUnlocked) return realCompleted;
      if (isPreviewUnlocked) {
        // Treat enrolled courses as 100% completed
        return courses.map((c) => ({
          ...c,
          progress: {
            ...c.progress,
            percentComplete: 100,
            completedLessons: c.progress?.totalLessons || 16,
            totalLessons: c.progress?.totalLessons || 16,
          },
        }));
      }
    } else if (isPreviewUnlocked) {
      // Mock sample course for instant preview
      return [
        {
          product: {
            id: 'demo-unlocked-course',
            title: 'Hydraulic System Basics',
            slug: 'hydraulic-system-basics',
            shortDescription: 'Industrial hydraulic engineering fundamentals and circuit design.',
          },
          progress: {
            percentComplete: 100,
            completedLessons: 16,
            totalLessons: 16,
            lastAccessedAt: new Date().toISOString(),
          },
          enrollment: {
            id: 'enr-demo-unlocked',
            enrolledAt: new Date().toISOString(),
            status: 'ACTIVE',
            expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
          },
        } as unknown as EnrolledCourse,
      ];
    }
    return [];
  }, [courses, isPreviewUnlocked]);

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

  return (
    <div className="fixed inset-0 w-full h-[100dvh] max-h-[100dvh] bg-[#F4F4F5] text-[#0A0A0A] p-2 sm:p-2.5 overflow-hidden font-geom select-none z-10 flex">
      <div className="w-full h-full bg-white rounded-xl overflow-hidden flex flex-col md:flex-row">
        {/* ============================================================== */}
        {/* 1. LEFT SIDEBAR: NAVIGATION TABS                               */}
        {/* ============================================================== */}
        <aside className="w-full shrink-0 md:flex-none md:w-60 lg:w-64 md:h-full md:shrink-0 bg-white border-b md:border-b-0 md:border-r border-black/15 flex flex-col overflow-hidden font-satoshi">
          {/* Top Header: Brand Logo HYDRO BASICS + Back / Home Link + Mobile Sandwich Button */}
          <div className="px-4 py-3.5 flex items-center justify-between shrink-0">
            <Link
              href="/"
              className="font-reddit flex flex-col -space-y-0.5 leading-[0.92] text-[#0033FF] hover:opacity-90 transition-opacity select-none"
              title="HYDRO BASICS Home"
            >
              <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.01em] uppercase">
                HYDRO
              </span>
              <span className="font-reddit font-extrabold text-[15px] sm:text-[16px] leading-[0.92] tracking-[0.01em] uppercase">
                BASICS
              </span>
            </Link>
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[12.5px] text-[#71717A] hover:text-[#0A0A0A] transition-colors"
                title="Back to Home"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Home</span>
              </Link>

              {/* Sandwich Toggle Button on right of Home (Mobile only) */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
                aria-expanded={isMobileMenuOpen}
                className="md:hidden w-8 h-8 relative flex items-center justify-center text-[#52525B] hover:text-[#0A0A0A] hover:bg-black/[0.04] rounded-[5px] transition-colors cursor-pointer select-none"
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

          {/* Thin Stroke Separation Line */}
          <div className="border-b border-black/15 w-full shrink-0" />

          {/* Mobile Expandable Tabs Stack (Sandwich Dropdown) */}
          <div
            className={`md:hidden grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
              isMobileMenuOpen
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
          >
            <div className="max-h-[min(72vh,calc(100dvh-120px))] overflow-y-auto custom-scrollbar overscroll-contain [touch-action:pan-y]">
              <nav
                aria-label="Student Navigation Mobile"
                onTouchStart={handleMobileNavTouchStart}
                onTouchMove={handleMobileNavTouchMove}
                onTouchEnd={handleMobileNavTouchEnd}
                onTouchCancel={handleMobileNavTouchEnd}
                onClickCapture={handleMobileNavClickCapture}
                className="flex flex-col px-2.5 py-3 select-none [-webkit-tap-highlight-color:transparent]"
              >
                {/* SECTION 1: Main */}
                <div className="px-3 pb-1.5 text-[13.5px] font-normal text-[#3F3F46] select-none">
                  Main
                </div>
                <div className="flex flex-col gap-[3px]">
                  {mainNavTabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleTabChange(tab.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none [-webkit-tap-highlight-color:transparent] ${
                          isActive ? 'bg-black/[0.06]' : 'hover:bg-black/[0.03]'
                        }`}
                      >
                        <Icon
                          strokeWidth={1.85}
                          className="w-[17px] h-[17px] shrink-0 text-black"
                        />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}

                  {user?.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] rounded-[7px] text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer select-none [-webkit-tap-highlight-color:transparent]"
                    >
                      <ShieldCheck
                        strokeWidth={1.85}
                        className="w-[17px] h-[17px] shrink-0 text-emerald-600"
                      />
                      <span>Admin Console</span>
                    </Link>
                  )}
                </div>

                {/* SECTION 2: Tools */}
                <div className="mt-5 px-3 pb-1.5 text-[13.5px] font-normal text-[#3F3F46] select-none">
                  Tools
                </div>
                <div className="flex flex-col gap-[3px]">
                  {/* Item 1: Calculator with expandable nested sub-sections */}
                  <div className="flex flex-col gap-[3px]">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCalculatorOpen((prev) => !prev);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none group [-webkit-tap-highlight-color:transparent] ${
                        activeTab === 'calculator' && !isCalculatorOpen
                          ? 'bg-black/[0.06]'
                          : 'hover:bg-black/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Sigma
                          strokeWidth={1.85}
                          className="w-[17px] h-[17px] shrink-0 text-black"
                        />
                        <span className="truncate">Calculator</span>
                      </div>
                      <ChevronDown
                        strokeWidth={1.75}
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                          isCalculatorOpen ? 'rotate-180 text-[#52525B]' : 'rotate-0 text-[#71717A]'
                        }`}
                      />
                    </button>

                    {/* Nested Sub-sections with Tree Line */}
                    <div
                      className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                        isCalculatorOpen
                          ? 'max-h-[200px] opacity-100'
                          : 'max-h-0 opacity-0 pointer-events-none'
                      }`}
                    >
                      <div className="flex flex-col pt-0.5">
                        {CALCULATOR_SUB_SECTIONS.map((sub, idx) => {
                          const isSubActive =
                            activeTab === 'calculator' && activeCalculatorSection === sub.id;
                          const isLast = idx === CALCULATOR_SUB_SECTIONS.length - 1;

                          return (
                            <div key={sub.id} className="relative flex items-center h-[34px]">
                              <svg
                                className="absolute left-0 top-0 w-7 h-full pointer-events-none"
                                viewBox="0 0 28 34"
                                fill="none"
                              >
                                {!isLast && (
                                  <line
                                    x1="20"
                                    y1="0"
                                    x2="20"
                                    y2="34"
                                    stroke="rgba(0, 0, 0, 0.14)"
                                    strokeWidth="1.25"
                                  />
                                )}
                                <path
                                  d="M 20 0 V 9 C 20 14, 23 17, 28 17"
                                  stroke={isSubActive ? '#0A0A0A' : 'rgba(0, 0, 0, 0.14)'}
                                  strokeWidth="1.25"
                                  fill="none"
                                />
                              </svg>
                              <button
                                type="button"
                                onClick={() => handleCalculatorSubSectionChange(sub.id)}
                                className={`ml-7 w-full flex items-center px-3 py-1 text-[14px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none truncate [-webkit-tap-highlight-color:transparent] ${
                                  isSubActive ? 'bg-black/[0.06]' : 'hover:bg-black/[0.03]'
                                }`}
                              >
                                <span className="truncate">{sub.label}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Item 2: Symbols */}
                  <button
                    type="button"
                    onClick={() => handleTabChange('symbols')}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none [-webkit-tap-highlight-color:transparent] ${
                      activeTab === 'symbols' ? 'bg-black/[0.06]' : 'hover:bg-black/[0.03]'
                    }`}
                  >
                    <Shapes strokeWidth={1.85} className="w-[17px] h-[17px] shrink-0 text-black" />
                    <span className="truncate">Symbols</span>
                  </button>
                </div>

                {/* SECTION 3: Profile */}
                <div className="mt-5 px-3 pb-1.5 text-[13.5px] font-normal text-[#3F3F46] select-none">
                  Profile
                </div>
                <div className="flex flex-col gap-[3px]">
                  {profileNavTabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleTabChange(tab.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none [-webkit-tap-highlight-color:transparent] ${
                          isActive ? 'bg-black/[0.06]' : 'hover:bg-black/[0.03]'
                        }`}
                      >
                        <Icon
                          strokeWidth={1.85}
                          className="w-[17px] h-[17px] shrink-0 text-black"
                        />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] rounded-[7px] text-black hover:text-rose-600 hover:bg-rose-50/70 transition-colors cursor-pointer select-none text-left group [-webkit-tap-highlight-color:transparent]"
                  >
                    <LogOut
                      strokeWidth={1.85}
                      className="w-[17px] h-[17px] shrink-0 text-black group-hover:text-rose-600 transition-colors"
                    />
                    <span>Log Out</span>
                  </button>
                </div>
              </nav>
            </div>
          </div>

          {/* Desktop Vertical Tabs Stack with Smooth Sliding Highlight Pill */}
          <nav
            ref={desktopNavRef}
            aria-label="Student Navigation Desktop"
            style={{ overflowAnchor: 'none' }}
            className="relative hidden md:flex flex-1 flex-col overflow-y-auto custom-scrollbar px-2.5 py-4"
          >
            {/* SECTION 1: Main */}
            <div className="px-3 pb-1.5 text-[13.5px] font-normal text-[#3F3F46] select-none">
              Main
            </div>
            <div className="relative flex flex-col gap-[3px]">
              {/* Smooth Sliding Highlight Pill for Main */}
              <div
                className="absolute left-0 right-0 rounded-[7px] bg-black/[0.06] pointer-events-none z-0"
                style={{
                  top: sectionIndicators.main.top,
                  height: sectionIndicators.main.height,
                  opacity: currentSection === 'main' ? 1 : 0,
                  transition:
                    slideEnabledSection === 'main'
                      ? 'top 200ms cubic-bezier(0.4, 0, 0.2, 1), height 200ms cubic-bezier(0.4, 0, 0.2, 1)'
                      : 'none',
                }}
              />

              {mainNavTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`relative z-10 w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none group ${
                      isActive ? (!mounted ? 'bg-black/[0.06]' : '') : 'hover:bg-black/[0.03]'
                    }`}
                  >
                    <Icon strokeWidth={1.85} className="w-[17px] h-[17px] shrink-0 text-black" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}

              {user?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="relative z-10 w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] rounded-[7px] transition-colors text-left text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 cursor-pointer select-none group"
                >
                  <ShieldCheck
                    strokeWidth={1.85}
                    className="w-[17px] h-[17px] shrink-0 text-emerald-600 transition-colors"
                  />
                  <span className="truncate">Admin Console</span>
                </Link>
              )}
            </div>

            {/* SECTION 2: Tools */}
            <div className="mt-5 px-3 pb-1.5 text-[13.5px] font-normal text-[#3F3F46] select-none">
              Tools
            </div>
            <div className="relative flex flex-col gap-[3px]">
              {/* Smooth Sliding Highlight Pill for Tools */}
              <div
                className="absolute left-0 right-0 rounded-[7px] bg-black/[0.06] pointer-events-none z-0"
                style={{
                  top: sectionIndicators.tool.top,
                  height: sectionIndicators.tool.height,
                  opacity:
                    currentSection === 'tool' && (activeTab === 'symbols' || !isCalculatorOpen)
                      ? 1
                      : 0,
                  transition:
                    slideEnabledSection === 'tool'
                      ? 'top 200ms cubic-bezier(0.4, 0, 0.2, 1), height 200ms cubic-bezier(0.4, 0, 0.2, 1), opacity 150ms ease-out'
                      : 'opacity 150ms ease-out',
                }}
              />

              {/* Item 1: Calculator with expandable nested sub-sections */}
              <div className="flex flex-col">
                <button
                  ref={(el) => {
                    tabRefs.current['calculator'] = el;
                  }}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const nav = desktopNavRef.current;
                    const currentScroll = nav?.scrollTop ?? 0;
                    setIsCalculatorOpen((prev) => !prev);
                    if (nav) {
                      requestAnimationFrame(() => {
                        nav.scrollTop = currentScroll;
                      });
                    }
                  }}
                  className={`relative z-10 w-full flex items-center justify-between px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none group ${
                    activeTab === 'calculator' && !isCalculatorOpen
                      ? !mounted
                        ? 'bg-black/[0.06]'
                        : ''
                      : 'hover:bg-black/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Sigma strokeWidth={1.85} className="w-[17px] h-[17px] shrink-0 text-black" />
                    <span className="truncate">Calculator</span>
                  </div>
                  <ChevronDown
                    strokeWidth={1.75}
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                      isCalculatorOpen ? 'rotate-180 text-[#52525B]' : 'rotate-0 text-[#71717A]'
                    }`}
                  />
                </button>

                {/* Nested Dropdown Sub-sections with Tree Line */}
                <div
                  className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                    isCalculatorOpen
                      ? 'max-h-[200px] opacity-100'
                      : 'max-h-0 opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="flex flex-col pt-0.5">
                    {CALCULATOR_SUB_SECTIONS.map((sub, idx) => {
                      const isSubActive =
                        activeTab === 'calculator' && activeCalculatorSection === sub.id;
                      const isLast = idx === CALCULATOR_SUB_SECTIONS.length - 1;

                      return (
                        <div key={sub.id} className="relative flex items-center h-[34px]">
                          {/* Tree Branch Connector SVG */}
                          <svg
                            className="absolute left-0 top-0 w-7 h-full pointer-events-none"
                            viewBox="0 0 28 34"
                            fill="none"
                            preserveAspectRatio="none"
                          >
                            {!isLast && (
                              <line
                                x1="20"
                                y1="0"
                                x2="20"
                                y2="34"
                                stroke="rgba(0, 0, 0, 0.14)"
                                strokeWidth="1.25"
                              />
                            )}
                            <path
                              d="M 20 0 V 9 C 20 14, 23 17, 28 17"
                              stroke={isSubActive ? '#0A0A0A' : 'rgba(0, 0, 0, 0.14)'}
                              strokeWidth="1.25"
                              fill="none"
                            />
                          </svg>

                          {/* Sub-item button */}
                          <button
                            type="button"
                            onClick={() => handleCalculatorSubSectionChange(sub.id)}
                            className={`ml-7 w-full flex items-center px-3 py-1 text-[14px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none truncate ${
                              isSubActive ? 'bg-black/[0.06]' : 'hover:bg-black/[0.03]'
                            }`}
                          >
                            <span className="truncate">{sub.label}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Item 2: Symbols */}
              <button
                key="symbols"
                ref={(el) => {
                  tabRefs.current['symbols'] = el;
                }}
                type="button"
                onClick={() => handleTabChange('symbols')}
                className={`relative z-10 w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none group ${
                  activeTab === 'symbols'
                    ? !mounted
                      ? 'bg-black/[0.06]'
                      : ''
                    : 'hover:bg-black/[0.03]'
                }`}
              >
                <Shapes strokeWidth={1.85} className="w-[17px] h-[17px] shrink-0 text-black" />
                <span className="truncate">Symbols</span>
              </button>
            </div>

            {/* SECTION 3: Profile */}
            <div className="mt-5 px-3 pb-1.5 text-[13.5px] font-normal text-[#3F3F46] select-none">
              Profile
            </div>
            <div className="relative flex flex-col gap-[3px]">
              {/* Smooth Sliding Highlight Pill for Profile */}
              <div
                className="absolute left-0 right-0 rounded-[7px] bg-black/[0.06] pointer-events-none z-0"
                style={{
                  top: sectionIndicators.profile.top,
                  height: sectionIndicators.profile.height,
                  opacity: currentSection === 'profile' ? 1 : 0,
                  transition:
                    slideEnabledSection === 'profile'
                      ? 'top 200ms cubic-bezier(0.4, 0, 0.2, 1), height 200ms cubic-bezier(0.4, 0, 0.2, 1)'
                      : 'none',
                }}
              />

              {profileNavTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`relative z-10 w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] text-black rounded-[7px] transition-colors text-left cursor-pointer select-none group ${
                      isActive ? (!mounted ? 'bg-black/[0.06]' : '') : 'hover:bg-black/[0.03]'
                    }`}
                  >
                    <Icon strokeWidth={1.85} className="w-[17px] h-[17px] shrink-0 text-black" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}

              {/* Log Out Button */}
              <button
                type="button"
                onClick={() => logout()}
                className="relative z-10 w-full flex items-center gap-2.5 px-3 py-1.5 text-[14.5px] font-[470] rounded-[7px] transition-colors text-left text-black hover:text-rose-600 hover:bg-rose-50/70 cursor-pointer select-none group"
              >
                <LogOut
                  strokeWidth={1.85}
                  className="w-[17px] h-[17px] shrink-0 text-black group-hover:text-rose-600 transition-colors"
                />
                <span className="truncate">Log Out</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* ============================================================== */}
        {/* 2. RIGHT WORKSPACE: CONTENT                                    */}
        {/* ============================================================== */}
        <main className="w-full flex-1 min-h-0 md:h-full md:min-w-0 bg-white flex flex-col overflow-hidden relative">
          {/* Scrollable Tab Content Workspace */}
          <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8 md:px-9 md:pt-7 md:pb-9">
            <div className="w-full max-w-5xl space-y-6 text-left">
              {/* TAB 1: COURSES */}
              {activeTab === 'courses' && (
                <div className="space-y-6 text-left">
                  {/* Welcome Header */}
                  <div className="text-left">
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-[#0A0A0A] tracking-[-0.02em] leading-tight">
                      {greeting.title}
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#52525B] mt-1 font-normal">
                      {greeting.subtitle}
                    </p>
                  </div>

                  {/* Error Notice */}
                  {coursesError && (
                    <div className="p-3.5 rounded-[4px] bg-rose-50 border border-rose-200 text-rose-700 text-[13px] sm:text-[13.5px] font-normal flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" strokeWidth={1.75} />
                      <span>{coursesError}</span>
                    </div>
                  )}

                  {/* Courses Loading Skeleton */}
                  {(coursesLoading || authLoading) && courses.length === 0 ? (
                    <div className="relative w-full md:w-fit max-w-full bg-white border border-black/15 rounded-[4px] p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 animate-pulse select-none">
                      {/* Desktop Status Badge Placeholder */}
                      <div className="hidden md:block absolute top-5 right-5 h-5 w-16 bg-black/[0.06] rounded-[4px] shrink-0" />

                      {/* Course Thumbnail Skeleton */}
                      <div className="w-full aspect-square md:w-[135px] md:h-[135px] bg-black/[0.06] border border-black/10 rounded-[4px] shrink-0 self-start" />

                      {/* Course Content Details Skeleton */}
                      <div className="w-full md:w-[530px] max-w-full flex-1 flex flex-col justify-start gap-3.5 min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-3 md:pr-20">
                            <div className="h-6 w-44 sm:w-52 bg-black/[0.08] rounded-[4px]" />
                            <div className="md:hidden h-5 w-16 bg-black/[0.06] rounded-[4px] shrink-0" />
                          </div>
                          <div className="h-4 w-full bg-black/[0.05] rounded-[4px] mt-1.5 sm:mt-2" />
                        </div>

                        <div className="flex flex-col gap-3">
                          <div className="w-full flex items-center gap-2.5">
                            <div className="h-3 w-7 bg-black/[0.06] rounded shrink-0" />
                            <div className="flex-1 h-1.5 bg-black/[0.06] rounded-full" />
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                            <div className="h-9 sm:h-10 w-36 bg-black/10 rounded-[5px]" />
                            <div className="h-9 sm:h-10 w-32 bg-black/[0.04] border border-black/10 rounded-[5px]" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : courses.length === 0 && !coursesError ? (
                    <div className="relative w-fit max-w-full bg-white border border-black/15 rounded-[4px] p-5 sm:p-6 text-left space-y-4 select-none">
                      <div className="space-y-1.5">
                        <h2 className="text-[15px] sm:text-[16px] font-medium text-[#0A0A0A] tracking-[-0.01em]">
                          No active courses
                        </h2>
                        <p className="text-[13.5px] text-[#52525B] leading-relaxed font-normal">
                          You are not currently enrolled in any courses. Explore our masterclass to
                          start learning.
                        </p>
                      </div>
                      <div>
                        <Link
                          href="/#pricing"
                          className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-4 sm:px-5 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] transition-colors select-none"
                        >
                          <span>Explore Masterclass</span>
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
                            className="relative w-full md:w-fit max-w-full bg-white border border-black/15 hover:border-black/25 rounded-[4px] p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 transition-colors duration-200 select-none"
                          >
                            {/* Desktop Active Status Badge */}
                            <span className="hidden md:inline-flex absolute top-5 right-5 px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[4px] shrink-0 select-none z-10">
                              {c.entitlement?.status || 'ACTIVE'}
                            </span>

                            {/* Course Thumbnail */}
                            <div className="relative w-full aspect-square md:w-[135px] md:h-[135px] shrink-0 self-start rounded-[4px] overflow-hidden bg-neutral-100 border border-black/10 flex items-center justify-center">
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
                                  <h2 className="text-[18px] sm:text-[20px] font-medium text-[#0A0A0A] tracking-[-0.015em] leading-snug">
                                    <Link
                                      href={`/learn/${c.product.slug}`}
                                      className="hover:text-[#0033FF] transition-colors"
                                    >
                                      {c.product.title}
                                    </Link>
                                  </h2>
                                  <span className="md:hidden px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[4px] shrink-0 select-none">
                                    {c.entitlement?.status || 'ACTIVE'}
                                  </span>
                                </div>

                                {/* Dynamic Course Description */}
                                <p className="text-[13px] sm:text-[13.5px] text-[#52525B] leading-relaxed mt-1.5 font-normal line-clamp-2 md:line-clamp-none">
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
                                    className="h-9 sm:h-10 px-4 sm:px-5 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] inline-flex items-center justify-center gap-1.5 transition-colors select-none"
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
                                    className="h-9 sm:h-10 px-4 sm:px-5 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#0A0A0A] border border-black/15 hover:border-black/35 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] inline-flex items-center justify-center gap-1.5 transition-colors select-none"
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
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-[#0A0A0A] tracking-[-0.02em] leading-tight">
                      Credentials
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#52525B] mt-1 font-normal">
                      Official verified credentials of completion signed by instructor.
                    </p>
                  </div>

                  {completedCourses.length === 0 ? (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      {/* Clean No-Credentials Card */}
                      <div className="relative w-fit max-w-full bg-white border border-black/15 rounded-[4px] p-5 sm:p-6 text-left space-y-4 select-none">
                        <div className="space-y-1.5">
                          <h2 className="text-[15px] sm:text-[16px] font-medium text-[#0A0A0A] tracking-[-0.01em]">
                            No credentials earned yet
                          </h2>
                          <p className="text-[13.5px] text-[#52525B] leading-relaxed font-normal">
                            Complete all lesson modules in your enrolled courses to unlock your
                            verified certificates.
                          </p>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => handleTabChange('courses')}
                            className="h-9 sm:h-10 px-4 sm:px-5 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none"
                          >
                            <span>Go to My Courses</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      {completedCourses.map((c) => (
                        <div
                          key={c.product.id}
                          className="relative w-full md:w-fit max-w-full bg-white border border-black/15 hover:border-black/25 rounded-[4px] p-4 sm:p-5 flex flex-col md:flex-row items-start gap-5 lg:gap-6 transition-colors duration-200 select-none"
                        >
                          {/* Desktop Verified Badge */}
                          <span className="hidden md:inline-flex absolute top-5 right-5 px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[4px] shrink-0 select-none z-10">
                            VERIFIED
                          </span>

                          {/* Certificate Miniature Preview Graphic */}
                          <div className="relative w-full aspect-[4/3] md:w-[180px] md:h-[135px] shrink-0 self-start rounded-[4px] overflow-hidden bg-[#FAFAFA] border border-black/15 flex flex-col justify-between p-3.5">
                            <div className="absolute inset-0 bg-[radial-gradient(#00000010_1px,transparent_1px)] [background-size:8px_8px] pointer-events-none" />

                            {/* Top Row: Mini Certificate Header */}
                            <div className="relative z-10 flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <Award className="w-3.5 h-3.5 text-[#0033FF]" strokeWidth={1.75} />
                                <span className="text-[10px] font-medium tracking-[0.08em] text-[#0033FF] uppercase">
                                  OFFICIAL
                                </span>
                              </div>
                              <ShieldCheck
                                className="w-3.5 h-3.5 text-black/25"
                                strokeWidth={1.75}
                              />
                            </div>

                            {/* Center: Certificate Title in Miniature */}
                            <div className="relative z-10 text-center py-1">
                              <p className="text-[9px] uppercase tracking-[0.1em] text-[#71717A]">
                                CERTIFICATE OF COMPLETION
                              </p>
                              <p className="text-[12px] font-medium text-[#0A0A0A] truncate mt-0.5 px-1">
                                {c.product.title}
                              </p>
                            </div>

                            {/* Bottom Row: Verification Code & Status */}
                            <div className="relative z-10 flex items-center justify-between pt-1.5 border-t border-black/10 text-[9px] text-[#71717A] tabular-nums">
                              <span>ID: CERT-{c.product.slug.slice(0, 6).toUpperCase()}</span>
                              <span className="text-emerald-700 font-medium">SIGNED</span>
                            </div>
                          </div>

                          {/* Credential Details & Actions */}
                          <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
                            <div>
                              {/* Title with mobile status badge and desktop right padding */}
                              <div className="flex items-start justify-between gap-3 md:pr-20">
                                <h2 className="text-[18px] sm:text-[20px] font-medium text-[#0A0A0A] tracking-[-0.015em] leading-snug">
                                  <Link
                                    href={`/learn/${c.product.slug}`}
                                    className="hover:text-[#0033FF] transition-colors"
                                  >
                                    {c.product.title}
                                  </Link>
                                </h2>
                                <span className="md:hidden px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[4px] shrink-0 select-none">
                                  VERIFIED
                                </span>
                              </div>

                              {/* Credential Specifications */}
                              <div className="mt-2.5 space-y-1.5 text-[13px] sm:text-[13.5px] text-[#52525B]">
                                <p className="flex items-center gap-2">
                                  <span className="text-[#71717A] w-20 shrink-0">Credential:</span>
                                  <span className="text-[#0A0A0A] font-medium truncate">
                                    Verified Certificate of Completion
                                  </span>
                                </p>
                                <p className="flex items-center gap-2">
                                  <span className="text-[#71717A] w-20 shrink-0">Instructor:</span>
                                  <span className="text-[#0A0A0A] font-medium">
                                    {siteConfig.instructor.name}
                                  </span>
                                </p>
                                <p className="flex items-center gap-2">
                                  <span className="text-[#71717A] w-20 shrink-0">Status:</span>
                                  <span className="text-emerald-700 font-medium flex items-center gap-1">
                                    <CheckCircle2
                                      className="w-3.5 h-3.5 shrink-0"
                                      strokeWidth={1.75}
                                    />
                                    100% Curriculum Completed
                                  </span>
                                </p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-4 pt-3 border-t border-black/10 flex flex-wrap items-center gap-2.5 sm:gap-3">
                              <Link
                                href={`/learn/${c.product.slug}`}
                                className="h-9 sm:h-10 px-4 sm:px-5 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] inline-flex items-center justify-center gap-1.5 transition-colors select-none"
                              >
                                <span>Download Certificate</span>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                              </Link>
                              <Link
                                href={`/learn/${c.product.slug}`}
                                className="h-9 sm:h-10 px-4 sm:px-5 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#0A0A0A] border border-black/15 hover:border-black/35 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] inline-flex items-center justify-center transition-colors select-none"
                              >
                                <span>Review Lessons</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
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
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-[#0A0A0A] tracking-[-0.02em] leading-tight">
                      Symbols
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#52525B] mt-1 font-normal">
                      Standard ISO 1219 hydraulic circuit symbols library and schematic reference.
                    </p>
                  </div>

                  <div className="w-full flex flex-col gap-5 items-start text-left">
                    <div className="relative w-fit max-w-full bg-white border border-black/15 rounded-[4px] p-5 sm:p-6 text-left space-y-4 select-none">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-amber-700 bg-amber-50 border border-amber-200 rounded-[4px] shrink-0 select-none">
                          COMING SOON
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <h2 className="text-[15px] sm:text-[16px] font-medium text-[#0A0A0A] tracking-[-0.01em]">
                          Hydraulic Circuit Symbols
                        </h2>
                        <p className="text-[13.5px] text-[#52525B] leading-relaxed font-normal max-w-md">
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
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-[#0A0A0A] tracking-[-0.02em] leading-tight">
                      Settings
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#52525B] mt-1 font-normal">
                      Manage your personal details, email verification, and security credentials.
                    </p>
                  </div>

                  {/* 2-Column Responsive Grid: Profile on Left, Password on Right */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-start w-full max-w-md lg:max-w-[740px]">
                    {/* Personal Details Card (Left) */}
                    <div className="relative w-full lg:max-w-[355px] bg-white border border-black/15 rounded-[4px] overflow-hidden text-left select-none">
                      {/* Header */}
                      <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-black/15 flex items-center gap-2.5 bg-[#FAFAFA]">
                        <UserIcon className="w-4 h-4 text-[#52525B]" strokeWidth={1.75} />
                        <h2 className="text-[14.5px] sm:text-[15px] font-medium text-[#0A0A0A]">
                          Personal Information
                        </h2>
                      </div>

                      <div className="p-5 sm:p-6">
                        <form onSubmit={handleSaveProfile} className="space-y-4">
                          {/* Name Input */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-name"
                              className="text-[13px] font-medium text-[#18181B] block"
                            >
                              Full Name
                            </label>
                            <input
                              id="profile-name"
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Your name"
                              className="w-full h-10 px-3.5 bg-white border border-black/15 hover:border-black/35 rounded-[4px] text-[14px] text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] outline-none focus:outline-none focus:ring-0 transition-colors"
                            />
                          </div>

                          {/* Email Address */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-email"
                              className="text-[13px] font-medium text-[#18181B] block"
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
                                className="w-full h-10 px-3.5 pr-10 bg-[#FAFAFA] border border-black/15 rounded-[4px] text-[14px] text-[#71717A] cursor-not-allowed select-none focus:outline-none"
                              />
                              {user?.emailVerifiedAt && (
                                <div
                                  className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center text-emerald-600 select-none pointer-events-none"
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
                                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#0033FF] hover:opacity-80 transition-opacity"
                                >
                                  <span className="underline underline-offset-[3px] decoration-[#0033FF]/70">
                                    Enter 6-digit OTP
                                  </span>
                                  <ArrowRight className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                                </Link>
                                <button
                                  type="button"
                                  onClick={handleResendVerification}
                                  disabled={resendingVerification}
                                  className="text-[12.5px] font-medium text-[#52525B] hover:text-[#0A0A0A] underline underline-offset-[3px] cursor-pointer disabled:opacity-50 transition-colors"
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
                              className="text-[13px] font-medium text-[#18181B] block"
                            >
                              Phone Number
                            </label>
                            <input
                              id="profile-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+91 98765 43210"
                              className="w-full h-10 px-3.5 bg-white border border-black/15 hover:border-black/35 rounded-[4px] text-[14px] tabular-nums text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] outline-none focus:outline-none focus:ring-0 transition-colors"
                            />
                          </div>

                          <div className="pt-2">
                            <button
                              type="submit"
                              disabled={profileSaving}
                              className="w-full h-10 px-4 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13.5px] rounded-[5px] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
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
                    <div className="relative w-full lg:max-w-[355px] bg-white border border-black/15 rounded-[4px] overflow-hidden text-left select-none">
                      {/* Header */}
                      <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-black/15 flex items-center gap-2.5 bg-[#FAFAFA]">
                        <Lock className="w-4 h-4 text-[#52525B]" strokeWidth={1.75} />
                        <h2 className="text-[14.5px] sm:text-[15px] font-medium text-[#0A0A0A]">
                          Security &amp; Password
                        </h2>
                      </div>

                      <div className="p-5 sm:p-6">
                        <form onSubmit={handleChangePassword} className="space-y-4">
                          {passwordError && (
                            <div className="p-3 rounded-[4px] bg-rose-50 border border-rose-200 text-rose-700 text-[12.5px] font-normal">
                              {passwordError}
                            </div>
                          )}

                          {/* Current Password */}
                          <div className="space-y-1.5 text-left">
                            <label
                              htmlFor="profile-current-password"
                              className="text-[13px] font-medium text-[#18181B] block"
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
                                className="w-full h-10 px-3.5 pr-10 bg-white border border-black/15 hover:border-black/35 rounded-[4px] text-[14px] text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] outline-none focus:outline-none focus:ring-0 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#0A0A0A] p-1 cursor-pointer transition-colors"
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
                              className="text-[13px] font-medium text-[#18181B] block"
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
                                className="w-full h-10 px-3.5 pr-10 bg-white border border-black/15 hover:border-black/35 rounded-[4px] text-[14px] text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] outline-none focus:outline-none focus:ring-0 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#0A0A0A] p-1 cursor-pointer transition-colors"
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
                              className="text-[13px] font-medium text-[#18181B] block"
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
                                className="w-full h-10 px-3.5 pr-10 bg-white border border-black/15 hover:border-black/35 rounded-[4px] text-[14px] text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] outline-none focus:outline-none focus:ring-0 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#0A0A0A] p-1 cursor-pointer transition-colors"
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
                              className="w-full h-10 px-4 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13.5px] rounded-[5px] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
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
                    <h1 className="text-[22px] sm:text-[26px] font-medium text-[#0A0A0A] tracking-[-0.02em] leading-tight">
                      Payments &amp; Invoices
                    </h1>
                    <p className="text-[13.5px] sm:text-[14px] text-[#52525B] mt-1 font-normal">
                      Download official GST tax invoices in PDF format for company or personal
                      reimbursement.
                    </p>
                  </div>

                  {ordersLoading ? (
                    <div className="w-full flex flex-col items-start text-left">
                      <div className="relative w-full max-w-[520px] bg-white border border-black/15 rounded-[4px] overflow-hidden animate-pulse select-none">
                        {/* Header Bar Skeleton */}
                        <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-b border-black/10 flex items-center justify-between gap-3 bg-[#FAFAFA]">
                          <div className="h-3.5 w-32 bg-black/[0.08] rounded" />
                          <div className="h-3.5 w-16 bg-black/[0.08] rounded" />
                        </div>

                        {/* Card Body Skeleton */}
                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div className="h-4 w-3/5 bg-black/[0.08] rounded" />
                          <div className="h-3 w-28 bg-black/[0.05] rounded" />
                        </div>
                      </div>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="w-full flex flex-col gap-5 items-start text-left">
                      <div className="relative w-fit max-w-full bg-white border border-black/15 rounded-[4px] p-5 sm:p-6 text-left space-y-4 select-none">
                        <div className="space-y-1.5">
                          <h2 className="text-[15px] sm:text-[16px] font-medium text-[#0A0A0A] tracking-[-0.01em]">
                            No payment history yet
                          </h2>
                          <p className="text-[13.5px] text-[#52525B] leading-relaxed font-normal">
                            Once you enroll in a course, your official GST tax invoices and payment
                            receipts will appear here.
                          </p>
                        </div>
                        <div>
                          <Link
                            href="/#pricing"
                            className="h-9 sm:h-10 px-4 sm:px-5 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] inline-flex items-center justify-center gap-1.5 transition-colors select-none"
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
                            className="relative w-full max-w-[520px] bg-white border border-black/15 hover:border-black/25 rounded-[4px] overflow-hidden transition-colors duration-200 select-none text-left"
                          >
                            {/* Header Bar: Order reference, date, status, and total amount */}
                            <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-b border-black/10 flex items-center justify-between gap-3 bg-[#FAFAFA]">
                              {/* Order ID & Date */}
                              <div className="flex items-center gap-2 sm:gap-2.5 text-[12.5px] text-[#52525B] min-w-0">
                                <span className="font-medium text-[#0A0A0A] tabular-nums tracking-tight">
                                  {formatDisplayOrderId(ord.orderNumber || ord.id)}
                                </span>
                                <span className="text-black/20">&bull;</span>
                                <span className="text-[#52525B] font-normal whitespace-nowrap">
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
                                      ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                                      : ord.status === 'FAILED'
                                        ? 'text-rose-700 bg-rose-50 border border-rose-200'
                                        : 'text-[#52525B] bg-black/[0.04] border border-black/10'
                                  }`}
                                >
                                  {ord.status === 'PAID' ? 'PAID' : ord.status}
                                </span>
                                <span className="font-medium text-[13px] sm:text-[14px] text-[#0A0A0A] tabular-nums whitespace-nowrap">
                                  ₹{amountFormatted}
                                </span>
                              </div>
                            </div>

                            {/* Card Body: Course title and action buttons */}
                            <div className="p-4 sm:p-5 space-y-4">
                              <div className="space-y-1 min-w-0">
                                <h2 className="text-[15px] sm:text-[16px] font-medium text-[#0A0A0A] leading-snug">
                                  {ord.product.title}
                                </h2>
                                <p className="text-[12.5px] text-[#52525B] font-normal">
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
                                    className="h-9 sm:h-10 px-3 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#0A0A0A] border border-black/15 hover:border-black/35 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] transition-colors inline-flex items-center justify-center gap-2 select-none cursor-pointer disabled:opacity-60"
                                  >
                                    {downloadingInvoiceId === ord.invoice.id ? (
                                      <Loader2 className="w-3.5 h-3.5 text-[#52525B] animate-spin shrink-0" />
                                    ) : (
                                      <Download
                                        className="w-3.5 h-3.5 text-[#52525B] shrink-0"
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
                                  <div className="h-9 sm:h-10 px-3 bg-[#FAFAFA] text-[#71717A] border border-black/10 font-medium text-[12.5px] rounded-[5px] inline-flex items-center justify-center text-center w-full select-none">
                                    <span className="truncate">Generating Invoice</span>
                                  </div>
                                )}

                                <Link
                                  href={`/learn/${ord.product.slug}`}
                                  className="h-9 sm:h-10 px-4 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] transition-colors inline-flex items-center justify-center gap-1.5 text-center select-none"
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
    <div className="fixed inset-0 w-full h-[100dvh] max-h-[100dvh] bg-[#F4F4F5] text-[#0A0A0A] p-2 sm:p-2.5 overflow-hidden font-geom select-none z-10 flex">
      <div className="w-full h-full bg-white rounded-xl overflow-hidden flex flex-col md:flex-row">
        {/* Left Sidebar Skeleton */}
        <aside className="w-full shrink-0 md:flex-none md:w-60 lg:w-64 md:h-full md:shrink-0 bg-white border-b md:border-b-0 md:border-r border-black/15 flex flex-col overflow-hidden font-satoshi">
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
          <div className="hidden md:block p-2.5 space-y-1.5 animate-pulse">
            <div className="h-9 w-full bg-black/[0.06] rounded-[6px] flex items-center px-3 gap-2.5">
              <div className="w-4 h-4 bg-black/10 rounded" />
              <div className="h-3.5 w-20 bg-black/10 rounded" />
            </div>
            <div className="h-9 w-full bg-transparent rounded-[6px] flex items-center px-3 gap-2.5">
              <div className="w-4 h-4 bg-black/[0.06] rounded" />
              <div className="h-3.5 w-24 bg-black/[0.06] rounded" />
            </div>
            <div className="h-9 w-full bg-transparent rounded-[6px] flex items-center px-3 gap-2.5">
              <div className="w-4 h-4 bg-black/[0.06] rounded" />
              <div className="h-3.5 w-20 bg-black/[0.06] rounded" />
            </div>
            <div className="h-9 w-full bg-transparent rounded-[6px] flex items-center px-3 gap-2.5">
              <div className="w-4 h-4 bg-black/[0.06] rounded" />
              <div className="h-3.5 w-16 bg-black/[0.06] rounded" />
            </div>
            <div className="h-9 w-full bg-transparent rounded-[6px] flex items-center px-3 gap-2.5">
              <div className="w-4 h-4 bg-black/[0.06] rounded" />
              <div className="h-3.5 w-28 bg-black/[0.06] rounded" />
            </div>
          </div>
        </aside>

        {/* Right Workspace Skeleton */}
        <main className="w-full flex-1 min-h-0 md:h-full md:min-w-0 bg-white flex flex-col overflow-hidden relative">
          <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8 md:px-9 md:pt-7 md:pb-9 space-y-6">
            <div className="space-y-2 animate-pulse">
              <div className="h-6 w-44 bg-black/[0.08] rounded-md" />
              <div className="h-3.5 w-60 bg-black/[0.05] rounded-md" />
            </div>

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

export default function MyCoursesPage() {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <StudentDashboardContent />
    </Suspense>
  );
}
