import React from 'react';
import { siteConfig } from '../config/site';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { OutcomesSection } from '../components/landing/OutcomesSection';
import { HighlightsSection } from '../components/landing/HighlightsSection';
import { CertificateSection } from '../components/landing/CertificateSection';
import { InstructorSection } from '../components/landing/InstructorSection';
import { ReviewsSection } from '../components/landing/ReviewsSection';
import { FaqSection } from '../components/landing/FaqSection';
import { PricingSection } from '../components/landing/PricingSection';
import { LandingFooter } from '../components/landing/LandingFooter';

// Fetch course data on server with ISR revalidation (5 minutes)
async function getCourseData() {
  try {
    let res = await fetch(`${siteConfig.urls.api}/api/v1/courses/hydraulic-system-basics`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) {
      res = await fetch(`${siteConfig.urls.api}/api/v1/courses`);
      const json = await res.json();
      return json.success && Array.isArray(json.data) && json.data.length > 0 ? json.data[0] : null;
    }
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const course = await getCourseData();

  const title = course?.title || 'Hydraulic System Basics';
  const priceFormatted = course?.pricePaise
    ? `₹${(course.pricePaise / 100).toLocaleString('en-IN')}`
    : '₹4,999';
  const originalPriceFormatted = course?.compareAtPricePaise
    ? `₹${(course.compareAtPricePaise / 100).toLocaleString('en-IN')}`
    : '₹9,999';

  // Course JSON-LD Schema for SEO
  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: title,
    description: siteConfig.description,
    provider: {
      '@type': 'Organization',
      name: siteConfig.brandName,
      sameAs: siteConfig.urls.app,
    },
    instructor: {
      '@type': 'Person',
      name: siteConfig.instructor.name,
      jobTitle: 'Lead Hydraulic Specialist',
    },
    offers: {
      '@type': 'Offer',
      price: '4999.00',
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      validFrom: '2026-01-01',
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: 'PT20H',
    },
  };

  return (
    <div className="bg-white min-h-screen text-[#0A0A0A] font-geom relative selection:bg-black/10 selection:text-[#0A0A0A] overflow-x-hidden pt-[110px] md:pt-[116px]">
      {/* Background Noise Texture Overlay */}
      <div className="noise-texture" aria-hidden="true" />

      {/* Structured SEO Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />

      {/* Floating Glass Navbar */}
      <LandingNavbar />

      {/* Hero Section matching the screenshot */}
      <HeroSection courseSlug="hydraulic-system-basics" />

      {/* Course Outcomes & Practical Skills */}
      <OutcomesSection courseSlug="hydraulic-system-basics" />

      {/* Course Overview & Trust Metrics */}
      <HighlightsSection />

      {/* Official Certificate of Completion */}
      <CertificateSection />

      {/* 23+ Years Field Experience Instructor Profile */}
      <InstructorSection />

      {/* Social Proof & Student Reviews Slider */}
      <ReviewsSection />

      {/* Pricing & Instant Enrollment */}
      <PricingSection
        priceFormatted={priceFormatted}
        originalPriceFormatted={originalPriceFormatted}
        courseSlug="hydraulic-system-basics"
      />

      {/* Frequently Asked Questions */}
      <FaqSection />

      {/* Glassy Footer */}
      <LandingFooter />
    </div>
  );
}
