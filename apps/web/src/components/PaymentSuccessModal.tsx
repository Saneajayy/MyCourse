'use client';

import React, { useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { PaymentSuccessCard, PaymentSuccessData } from './PaymentSuccessCard';
export type { PaymentSuccessData };

export interface PaymentSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: 'verifying' | 'success';
  data?: PaymentSuccessData | null;
  onDownloadInvoice?: (e: React.MouseEvent) => void;
  downloadingInvoice?: boolean;
}

export function PaymentSuccessModal({
  isOpen,
  onClose,
  status,
  data,
  onDownloadInvoice,
  downloadingInvoice = false,
}: PaymentSuccessModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto select-none transition-all duration-200"
    >
      {/* Click backdrop to close */}
      <div className="fixed inset-0" aria-hidden="true" onClick={onClose} />

      {/* Modal Dialog Content */}
      <div className="relative z-10 w-full max-w-[460px] my-auto">
        {status === 'verifying' ? (
          <div className="relative bg-white border border-black/15 rounded-[6px] p-7 sm:p-9 shadow-2xl text-center space-y-4 font-geom">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 text-[#71717A] hover:text-[#0A0A0A] transition-colors cursor-pointer p-1 z-20 focus:outline-none"
            >
              <X className="w-4 h-4 stroke-[2]" />
            </button>
            <Loader2 className="w-10 h-10 animate-spin text-[#0A0A0A] mx-auto" />
            <h2 className="text-[20px] sm:text-[22px] font-medium text-[#0A0A0A] tracking-[-0.02em]">
              Verifying payment...
            </h2>
            <p className="text-[13px] text-[#52525B] leading-relaxed max-w-sm mx-auto">
              Please wait while we confirm your transaction and activate your course enrollment with
              the bank.
            </p>
          </div>
        ) : data ? (
          <PaymentSuccessCard
            data={data}
            onDownloadInvoice={onDownloadInvoice}
            downloadingInvoice={downloadingInvoice}
            onClose={onClose}
          />
        ) : null}
      </div>
    </div>
  );
}
