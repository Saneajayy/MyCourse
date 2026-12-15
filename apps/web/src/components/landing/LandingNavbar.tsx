'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/auth-context';
import { ArrowRight, Menu, X } from 'lucide-react';

interface NavItem {
  label: string;
  href?: string;
  unactionable?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { label: 'Overview', href: '/#overview' },
  { label: 'Instructor', href: '/#instructor' },
  { label: 'Reviews', href: '/#reviews' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'FAQs', href: '/#faqs' },
];

export function LandingNavbar() {
  const { isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 w-full font-geom select-none">
      {/* Top Sale Notice Strip */}
      <div
        className="relative w-full min-h-[46px] sm:min-h-[48px] py-2.5 px-4 flex items-center justify-center overflow-hidden"
        style={{
          background:
            'linear-gradient(90deg, #011B83 0%, #011A7D 20%, #011771 34%, #011158 50%, #011771 66%, #011A7D 80%, #011B83 100%)',
        }}
      >
        {/* Three rows of crisp pinpoint dots fading smoothly toward the center (hidden on mobile) */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[36px]"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(235, 242, 255, 0.8) 0.65px, transparent 0.75px)',
            backgroundSize: '26px 12px',
            backgroundPosition: 'center top',
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0) 41%, rgba(0,0,0,0) 59%, rgba(0,0,0,0.28) 68%, rgba(0,0,0,0.85) 82%, rgba(0,0,0,1) 100%)',
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0) 41%, rgba(0,0,0,0) 59%, rgba(0,0,0,0.28) 68%, rgba(0,0,0,0.85) 82%, rgba(0,0,0,1) 100%)',
          }}
        />

        {/* Sale Notice Copy */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center text-[11px] sm:text-[12.5px] leading-none">
          <span className="text-white/95 font-medium uppercase tracking-[0.04em]">
            THE NEW YEAR SALE IS LIVE.
          </span>
          <Link
            href="/#pricing"
            className="inline-flex items-center gap-1.5 text-[#D4FF00] hover:opacity-85 transition-opacity font-medium tracking-[0.01em]"
          >
            <span className="underline underline-offset-[3px] decoration-[#D4FF00]/80">
              Get course at only ₹3999
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          </Link>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="w-full bg-white border-b border-black/[0.06] shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
        <nav
          aria-label="Main Navigation"
          className="max-w-[1180px] mx-auto h-16 md:h-[68px] px-4 sm:px-8 lg:px-10 flex items-center justify-between gap-3 sm:gap-6"
        >
          {/* Left Side: Brand Logo + Navigation Links */}
          <div className="flex items-center gap-8 lg:gap-12 xl:gap-14">
            {/* Stacked Brand Logo in #0033FF */}
            <Link
              href="/"
              className="font-reddit flex flex-col justify-center -space-y-0.5 leading-[0.92] text-[#0033FF] hover:opacity-90 transition-opacity shrink-0"
              aria-label="HYDRO BASICS Home"
            >
              <span className="font-reddit font-extrabold text-[17.5px] sm:text-[21px] tracking-[0.01em] uppercase leading-[0.92]">
                HYDRO
              </span>
              <span className="font-reddit font-extrabold text-[17.5px] sm:text-[21px] tracking-[0.01em] uppercase leading-[0.92]">
                BASICS
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-7 xl:gap-9">
              {NAV_LINKS.map((link) =>
                link.unactionable || !link.href ? (
                  <span
                    key={link.label}
                    aria-disabled="true"
                    className="text-[#18181B] font-medium text-[15px] tracking-[-0.01em] py-2 cursor-default"
                  >
                    {link.label}
                  </span>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-[#18181B] hover:text-[#0033FF] font-medium text-[15px] tracking-[-0.01em] transition-colors py-2"
                  >
                    {link.label}
                  </Link>
                ),
              )}
            </div>
          </div>

          {/* Right Side: Sign in & Enroll now Buttons + Mobile Menu Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Desktop Action Buttons */}
            <div className="hidden sm:flex items-center gap-3">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="nav-btn-shine relative overflow-hidden h-10 px-5 rounded-md bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[14px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span className="relative z-10">My Courses</span>
                  <ArrowRight className="relative z-10 w-4 h-4 shrink-0" strokeWidth={1.75} />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="h-10 px-5 rounded-md bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#111111] border border-[#D4D4D8] font-medium text-[14px] tracking-[-0.01em] inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    Sign in
                  </Link>

                  <Link
                    href="/#pricing"
                    className="nav-btn-shine relative overflow-hidden h-10 px-5 rounded-md bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[14px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <span className="relative z-10">Enroll now</span>
                    <ArrowRight className="relative z-10 w-4 h-4 shrink-0" strokeWidth={1.75} />
                  </Link>
                </>
              )}
            </div>

            {/* Compact Mobile CTAs */}
            <div className="flex sm:hidden items-center gap-1.5">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="nav-btn-shine relative overflow-hidden h-9 px-3.5 rounded-md bg-[#0A0A0A] hover:bg-neutral-800 text-white font-medium text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span className="relative z-10">My Courses</span>
                  <ArrowRight className="relative z-10 w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="h-8 px-2.5 rounded-md bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#111111] border border-[#D4D4D8] font-medium text-[12.5px] inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/#pricing"
                    className="nav-btn-shine relative overflow-hidden h-8 px-2.5 rounded-md bg-[#0A0A0A] hover:bg-neutral-800 text-white font-medium text-[12.5px] inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span className="relative z-10">Enroll now</span>
                    <ArrowRight className="relative z-10 w-3 h-3 shrink-0" strokeWidth={1.75} />
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden h-10 w-9 relative flex items-center justify-center text-[#18181B] hover:opacity-70 transition-opacity focus:outline-none cursor-pointer"
            >
              <Menu
                className={`w-5 h-5 absolute transition-all duration-300 ease-in-out ${
                  isMobileMenuOpen
                    ? 'opacity-0 rotate-90 scale-75'
                    : 'opacity-100 rotate-0 scale-100'
                }`}
              />
              <X
                className={`w-5 h-5 absolute transition-all duration-300 ease-in-out ${
                  isMobileMenuOpen
                    ? 'opacity-100 rotate-0 scale-100'
                    : 'opacity-0 -rotate-90 scale-75'
                }`}
              />
            </button>
          </div>
        </nav>

        {/* Mobile Menu Dropdown */}
        <div
          className={`lg:hidden bg-white border-t border-black/[0.06] transition-all duration-300 ease-in-out ${
            isMobileMenuOpen
              ? 'opacity-100 pointer-events-auto visible'
              : 'opacity-0 pointer-events-none invisible border-t-transparent'
          }`}
        >
          <div
            className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
              isMobileMenuOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-col">
                {NAV_LINKS.map((link) =>
                  link.unactionable || !link.href ? (
                    <span
                      key={link.label}
                      aria-disabled="true"
                      className="w-full px-6 py-3.5 text-[#18181B] font-medium text-[15px] border-b border-black/15 cursor-default"
                    >
                      {link.label}
                    </span>
                  ) : (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full px-6 py-3.5 text-[#18181B] hover:text-[#0033FF] font-medium text-[15px] border-b border-black/15 transition-colors"
                    >
                      {link.label}
                    </Link>
                  ),
                )}

                <div className="px-6 py-4 flex flex-col gap-2.5 sm:hidden">
                  {isAuthenticated ? (
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full h-10 rounded-md bg-[#0A0A0A] hover:bg-neutral-800 text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>My Courses</span>
                      <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full h-10 rounded-md bg-white hover:bg-neutral-50 text-[#111111] border border-[#D4D4D8] font-medium text-sm inline-flex items-center justify-center transition-colors"
                      >
                        Sign in
                      </Link>
                      <Link
                        href="/#pricing"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full h-10 rounded-md bg-[#0A0A0A] hover:bg-neutral-800 text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>Enroll now</span>
                        <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
