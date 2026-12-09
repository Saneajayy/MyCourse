'use client';

import React, { useState } from 'react';
import { siteConfig } from '../../config/site';
import { useToast } from '../../components/ui';
import { apiClient } from '../../lib/api-client';
import { LandingNavbar } from '../../components/landing/LandingNavbar';
import { LandingFooter } from '../../components/landing/LandingFooter';
import { ArrowRight, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const PARAGRAPH_CLASS =
  'text-[14px] sm:text-[15px] text-[#3F3F46] font-normal leading-[1.7] text-justify [text-align-last:left] [text-justify:inter-word]';

const PILL_CLASS =
  'font-geist-mono inline-block text-[11.5px] sm:text-[12px] text-[#18181B] font-medium tracking-[-0.01em] bg-[#F4F4F5] border border-black/10 px-1.5 py-[1px] rounded-[4px] leading-[1.4] align-baseline';

const INPUT_CLASS =
  'w-full h-11 px-3.5 bg-white border border-black/20 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA]';

export default function ContactPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot field
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      await apiClient('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          subject: subject.trim(),
          message: message.trim(),
          website: website.trim(),
        }),
      });

      setIsSent(true);
      toastSuccess(
        'Message Received',
        'Our engineering support team will respond within 24 business hours.',
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to submit inquiry. Please try again.';
      setErrorMessage(msg);
      toastError('Submission Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] font-sans selection:bg-black/10 selection:text-[#0A0A0A] overflow-x-hidden pt-16 md:pt-[68px]">
      <LandingNavbar />

      {/* Header Band Inside Landing Page Swiss Rail */}
      <header className="w-full border-b border-black/20 font-geom">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20 px-6 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20 text-center">
          <p className="font-geist-mono uppercase text-[#52525B] font-medium text-[11.5px] sm:text-[12.5px] tracking-[0.06em]">
            Engineering Support Desk
          </p>
          <h1 className="mt-3 text-[#0A0A0A] uppercase font-medium tracking-[-0.025em] leading-[1.08] text-[32px] sm:text-[44px] md:text-[54px]">
            CONTACT SUPPORT
          </h1>
        </div>
      </header>

      {/* Main Split Contact Band Matching Landing Page Architecture */}
      <main className="w-full border-b border-black/20 font-geom">
        <div className="w-[92%] sm:w-[90%] lg:w-[86%] max-w-[1360px] mx-auto border-x border-black/20">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Structured Contact Channels Separated by Crisp Hairlines */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-black/20 divide-y divide-black/20 text-left">
              {/* Direct Support Email */}
              <div className="px-6 py-7 sm:px-10 sm:py-8 lg:px-12 space-y-2">
                <p className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.06em] text-[#71717A]">
                  Direct Support Email
                </p>
                <p className={PARAGRAPH_CLASS}>
                  For login issues, video playback assistance, and refund requests:
                </p>
                <a
                  href={`mailto:${siteConfig.supportEmail}`}
                  className="inline-block text-[15px] sm:text-[16px] font-medium text-[#0033FF] underline underline-offset-[3px] decoration-[#0033FF]/70 hover:opacity-80 transition-opacity pt-0.5"
                >
                  {siteConfig.supportEmail}
                </a>
              </div>

              {/* Telephone & WhatsApp */}
              <div className="px-6 py-7 sm:px-10 sm:py-8 lg:px-12 space-y-2">
                <p className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.06em] text-[#71717A]">
                  Telephone &amp; WhatsApp
                </p>
                <p className={PARAGRAPH_CLASS}>
                  Direct engineer helpline for urgent enrollment or billing inquiries:
                </p>
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s+/g, '')}`}
                  className="inline-block font-geist-mono text-[14.5px] sm:text-[15.5px] font-medium text-[#0A0A0A] underline underline-offset-[3px] decoration-black/25 hover:text-[#0033FF] hover:decoration-[#0033FF] transition-colors pt-0.5"
                >
                  {siteConfig.contact.phone}
                </a>
              </div>

              {/* Corporate & Plant Training */}
              <div className="px-6 py-7 sm:px-10 sm:py-8 lg:px-12 space-y-2">
                <p className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.06em] text-[#71717A]">
                  Corporate &amp; Plant Training
                </p>
                <p className={PARAGRAPH_CLASS}>
                  Custom cohort training for factory engineering teams and bulk B2B purchase orders
                  with <span className={PILL_CLASS}>GST B2B Invoices</span> included.
                </p>
              </div>

              {/* Location & Working Hours */}
              <div className="px-6 py-7 sm:px-10 sm:py-8 lg:px-12 space-y-2.5">
                <p className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.06em] text-[#71717A]">
                  Location &amp; Desk Hours
                </p>
                <p className="text-[15px] font-medium text-[#0A0A0A]">
                  {siteConfig.contact.address}
                </p>
                <p className={PARAGRAPH_CLASS}>
                  Our engineering helpdesk operates{' '}
                  <strong className="font-medium text-[#0A0A0A]">{siteConfig.contact.hours}</strong>{' '}
                  (closed Sundays and Indian national holidays). All inquiries receive a response
                  within <span className={PILL_CLASS}>24 business hours</span>.
                </p>
              </div>
            </div>

            {/* Right Column: Minimalistic Inquiry Form */}
            <div className="lg:col-span-7 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14 text-left flex flex-col justify-center">
              <div className="space-y-2 mb-8">
                <h2 className="text-[24px] sm:text-[28px] lg:text-[32px] font-medium text-[#0A0A0A] tracking-[-0.02em] leading-[1.18]">
                  Send an online message.
                </h2>
                <p className={PARAGRAPH_CLASS}>
                  Fill out the form below and our technical operations desk will get back to you
                  within 24 business hours.
                </p>
              </div>

              {isSent ? (
                <div className="border border-black/20 rounded-[4px] p-8 sm:p-10 text-center space-y-4 bg-[#FAFAFA]">
                  <div className="w-10 h-10 rounded-full bg-[#0033FF]/10 text-[#0033FF] inline-flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-[20px] font-medium text-[#0A0A0A] tracking-[-0.015em]">
                    Message sent successfully
                  </h3>
                  <p className="text-[14.5px] text-[#3F3F46] max-w-md mx-auto leading-[1.65]">
                    Thank you for reaching out. We have received your inquiry and will reply to{' '}
                    <span className={PILL_CLASS}>{email}</span> within 24 business hours.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSent(false);
                        setName('');
                        setEmail('');
                        setSubject('');
                        setMessage('');
                      }}
                      className="h-10 px-5 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 text-white font-medium text-[14px] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website-field">Website</label>
                    <input
                      id="website-field"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {errorMessage && (
                    <div className="p-3.5 border border-red-200 bg-red-50 text-red-700 text-[13.5px] font-normal rounded-[4px] flex items-center gap-2.5">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                      >
                        Full Name <span className="text-[#0033FF]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                      >
                        Email Address <span className="text-[#0033FF]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        placeholder="engineer@plant.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                    >
                      Subject <span className="text-[#0033FF]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      placeholder="e.g. Corporate team enrollment question"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="font-geist-mono uppercase text-[11px] font-medium tracking-[0.05em] text-[#52525B] block mb-2"
                    >
                      Message <span className="text-[#0033FF]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      placeholder="Describe your inquiry..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full p-3.5 bg-white border border-black/20 hover:border-black/35 focus:border-[#0033FF] rounded-[4px] text-[#0A0A0A] text-[14.5px] font-normal outline-none focus:outline-none focus:ring-0 transition-colors placeholder:text-[#A1A1AA] resize-y"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="h-11 px-7 rounded-[5px] bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 select-none"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Sending message</span>
                        </>
                      ) : (
                        <>
                          <span>Send message</span>
                          <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
