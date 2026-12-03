'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { ShifaLogo } from '@/components/brand/ShifaLogo';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { buildGeneralWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';

export function SiteFooter() {
  const pathname = usePathname();
  const { settings } = useShowroom();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const telHref = buildTelHref(settings.phoneNumber);
  const waHref = buildGeneralWhatsAppUrl(undefined, settings);

  return (
    <footer className="border-t border-[#3A3834] bg-[#252525] text-[#EDE8DF]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <ShifaLogo
              logoUrl={settings.logoUrl}
              showroomName={settings.showroomName}
              tagline="Medavakkam · Chennai"
              invert
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#CFC8BC]">
              {settings.tagline}. Visit our Medavakkam showroom to experience fabric swatches,
              cushion densities, and bespoke sofa proportions crafted for Indian homes.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#626B54] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#4E5642]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Showroom</span>
              </a>
              <a
                href={telHref}
                className="inline-flex items-center gap-2 border border-[#524E48] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-[#EDE8DF] uppercase transition-colors hover:border-white hover:text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{settings.phoneNumber}</span>
              </a>
            </div>
          </div>

          {/* Sofa Collections */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-[#A99C8B] uppercase">
              Sofa Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DDD6CA]">
              <li>
                <Link href="/sofas?category=l-shaped-sofas" className="hover:text-white">
                  L-Shaped Sofas
                </Link>
              </li>
              <li>
                <Link href="/sofas?category=u-shaped-sofas" className="hover:text-white">
                  U-Shaped Sofas
                </Link>
              </li>
              <li>
                <Link href="/sofas?category=3-seater-sofas" className="hover:text-white">
                  3-Seater &amp; 2-Seater Sofas
                </Link>
              </li>
              <li>
                <Link href="/sofas?category=recliner-sofas" className="hover:text-white">
                  Recliner Sofas
                </Link>
              </li>
              <li>
                <Link href="/sofas?category=sofa-beds" className="hover:text-white">
                  Sofa Beds
                </Link>
              </li>
              <li>
                <Link href="/sofas?category=custom-made-sofas" className="hover:text-white">
                  Custom-Made Sofas
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-[#A99C8B] uppercase">
              Showroom
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DDD6CA]">
              <li>
                <Link href="/sofas" className="hover:text-white">
                  All Sofas
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  About Shifa Stores
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Book Showroom Visit
                </Link>
              </li>
              <li>
                <Link href="/furniture" className="hover:text-white">
                  Furniture (Expanding)
                </Link>
              </li>
              <li>
                <Link href="/electronics" className="hover:text-white">
                  Electronics (Expanding)
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[#A99C8B] hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Admin Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-[#A99C8B] uppercase">
              Visit &amp; Contact
            </h3>
            <div className="mt-4 space-y-3 text-sm text-[#DDD6CA]">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 hover:text-white"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A99C8B]" />
                <span>{settings.address}</span>
              </a>
              <a href={telHref} className="flex items-center gap-2.5 hover:text-white">
                <Phone className="h-4 w-4 shrink-0 text-[#A99C8B]" />
                <span>{settings.phoneNumber}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 hover:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#A99C8B]" />
                <span>{settings.email}</span>
              </a>
              {settings.businessHours.map((item) => (
                <div key={item.days} className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#A99C8B]" />
                  <span>
                    {item.days}: {item.hours}
                  </span>
                </div>
              ))}
              {settings.socialLinks.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 pt-1 text-xs tracking-[0.08em] text-[#EDE8DF] uppercase hover:text-white"
                >
                  <svg
                    className="h-4 w-4 text-[#A99C8B]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram @shifastores</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#383632] pt-6 text-xs text-[#9D9589] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.showroomName}. Medavakkam, Chennai. Catalogue
            &amp; Custom Quotation Showroom.
          </p>
          <p>Pricing &amp; stock confirmed directly via WhatsApp or Showroom Call.</p>
        </div>
      </div>
    </footer>
  );
}
