'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, Phone } from 'lucide-react';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { buildGeneralWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';

export function FloatingConcierge() {
  const pathname = usePathname();
  const { settings } = useShowroom();

  // Product detail pages already render their own product-specific sticky enquiry bar.
  if (pathname.startsWith('/admin') || pathname.startsWith('/products/')) {
    return null;
  }

  const telHref = buildTelHref(settings.phoneNumber);
  const waHref = buildGeneralWhatsAppUrl(undefined, settings);

  return (
    <div className="fixed right-4 bottom-4 left-4 z-30 flex items-center justify-end gap-2 sm:left-auto sm:right-6 sm:bottom-6">
      <a
        href={telHref}
        className="inline-flex flex-1 items-center justify-center gap-2 border border-[#252525] bg-white px-4 py-3 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase shadow-lg transition-colors hover:bg-[#EDE8DF] sm:flex-none"
        aria-label={`Call ${settings.showroomName}`}
      >
        <Phone className="h-4 w-4 text-[#626B54]" />
        <span>Call {settings.phoneNumber}</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex flex-1 items-center justify-center gap-2 bg-[#626B54] px-4 py-3 text-xs font-medium tracking-[0.08em] text-white uppercase shadow-lg transition-colors hover:bg-[#4E5642] sm:flex-none"
        aria-label="Request quote on WhatsApp"
      >
        <MessageCircle className="h-4 w-4" />
        <span>WhatsApp Quote</span>
      </a>
    </div>
  );
}
