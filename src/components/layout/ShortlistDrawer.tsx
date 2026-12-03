'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle, Phone, Trash2, X } from 'lucide-react';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { buildShortlistWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';

export function ShortlistDrawer() {
  const {
    settings,
    shortlist,
    isShortlistOpen,
    setIsShortlistOpen,
    removeShortlistItem,
    clearShortlist,
  } = useShowroom();

  if (!isShortlistOpen) return null;

  const waHref = buildShortlistWhatsAppUrl(shortlist, settings);
  const telHref = buildTelHref(settings.phoneNumber);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]">
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#F7F5F0] shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Showroom Sofa Shortlist"
      >
        <div className="flex items-center justify-between border-b border-[#DED8CE] px-6 py-5">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#73695C] uppercase">
              {settings.showroomName}
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#252525]">
              Shortlisted Sofas ({shortlist.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsShortlistOpen(false)}
            className="flex h-9 w-9 items-center justify-center border border-[#DED8CE] bg-white text-[#252525] hover:border-[#252525]"
            aria-label="Close shortlist"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {shortlist.length === 0 ? (
            <div className="border border-[#DED8CE] bg-white p-6 text-center">
              <p className="font-serif text-xl text-[#252525]">Your shortlist is empty</p>
              <p className="mt-2 text-sm text-[#4F4D49]">
                Save sofas while browsing to compare colour preferences or request a combined
                price quote from our Medavakkam showroom.
              </p>
              <Link
                href="/sofas"
                onClick={() => setIsShortlistOpen(false)}
                className="mt-5 inline-block bg-[#252525] px-5 py-2.5 text-xs font-medium tracking-[0.1em] text-white uppercase"
              >
                Explore Sofa Collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {shortlist.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 border border-[#DED8CE] bg-white p-3"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setIsShortlistOpen(false)}
                    className="relative h-20 w-24 shrink-0 overflow-hidden bg-[#EDE8DF]"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="text-[11px] tracking-[0.12em] text-[#73695C] uppercase">
                        {item.productCode}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsShortlistOpen(false)}
                        className="mt-0.5 block text-sm font-medium text-[#252525] hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.selectedColor && (
                        <p className="mt-1 text-xs text-[#4F4D49]">
                          Colour: {item.selectedColor}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeShortlistItem(item.id)}
                      className="mt-2 inline-flex items-center gap-1 self-start text-xs text-[#73695C] hover:text-[#252525]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {shortlist.length > 0 && (
          <div className="border-t border-[#DED8CE] bg-white p-6">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 bg-[#626B54] px-5 py-3.5 text-xs font-medium tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#4E5642]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Request Price Quote on WhatsApp</span>
            </a>
            <div className="mt-3 flex items-center justify-between gap-3">
              <a
                href={telHref}
                className="flex flex-1 items-center justify-center gap-2 border border-[#252525] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call {settings.phoneNumber}</span>
              </a>
              <button
                type="button"
                onClick={clearShortlist}
                className="px-3 py-2.5 text-xs text-[#73695C] underline hover:text-[#252525]"
              >
                Clear all
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
