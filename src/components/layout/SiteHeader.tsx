'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bookmark,
  Clock,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { ShifaLogo } from '@/components/brand/ShifaLogo';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { buildGeneralWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/sofas', label: 'Sofa Collection' },
  { href: '/sofas?category=custom-made-sofas', label: 'Custom Sofas' },
  { href: '/about', label: 'Showroom' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { settings, shortlist, setIsShortlistOpen } = useShowroom();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const telHref = buildTelHref(settings.phoneNumber);
  const waHref = buildGeneralWhatsAppUrl(undefined, settings);
  const primaryHours = settings.businessHours[0];

  return (
    <header className="sticky top-0 z-40 border-b border-[#DED8CE] bg-[#F7F5F0]/95 backdrop-blur-md">
      {/* Top Showroom Utility Strip */}
      <div className="bg-[#252525] text-[#EDE8DF]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-[11px] tracking-[0.08em] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#EDE8DF]/90 transition-colors hover:text-white"
            >
              <MapPin className="h-3.5 w-3.5 text-[#A99C8B]" />
              <span>Medavakkam Showroom · Perumbakkam Main Rd</span>
            </a>
            {primaryHours && (
              <span className="hidden items-center gap-1.5 text-[#EDE8DF]/80 md:inline-flex">
                <Clock className="h-3.5 w-3.5 text-[#A99C8B]" />
                <span>
                  {primaryHours.days}: {primaryHours.hours}
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-medium text-white transition-colors hover:text-[#A99C8B]"
            >
              <Phone className="h-3.5 w-3.5 text-[#A99C8B]" />
              <span>{settings.phoneNumber}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <ShifaLogo
            logoUrl={settings.logoUrl}
            showroomName={settings.showroomName}
            tagline="Medavakkam · Chennai"
          />
        </Link>

        {/* Desktop Links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => {
            const basePath = item.href.split('?')[0];
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === basePath && !item.href.includes('?');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] font-medium tracking-[0.06em] uppercase transition-colors ${
                  isActive
                    ? 'text-[#252525] underline decoration-[#626B54] decoration-2 underline-offset-8'
                    : 'text-[#4F4D49] hover:text-[#252525]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={() => setIsShortlistOpen(true)}
            className="inline-flex items-center gap-2 border border-[#DED8CE] bg-white px-3.5 py-2 text-xs font-medium tracking-[0.06em] text-[#252525] uppercase transition-colors hover:border-[#252525]"
            aria-label="Open shortlisted sofas"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#626B54]" />
            <span>Shortlist ({shortlist.length})</span>
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#626B54] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#4E5642]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp Quote</span>
          </a>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setIsShortlistOpen(true)}
            className="inline-flex items-center gap-1.5 border border-[#DED8CE] bg-white px-2.5 py-2 text-xs font-medium text-[#252525]"
            aria-label="Open shortlisted sofas"
          >
            <Bookmark className="h-4 w-4 text-[#626B54]" />
            <span>{shortlist.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#DED8CE] bg-white text-[#252525]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DED8CE] bg-[#F7F5F0] px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#EDE8DF] py-2 text-sm font-medium tracking-[0.06em] text-[#252525] uppercase"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#626B54] px-3 py-3 text-xs font-medium tracking-[0.08em] text-white uppercase"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
            <a
              href={telHref}
              className="inline-flex items-center justify-center gap-2 border border-[#252525] bg-white px-3 py-3 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
            >
              <Phone className="h-4 w-4" />
              <span>Call Now</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
