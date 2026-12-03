'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bookmark, MessageCircle, Phone } from 'lucide-react';
import type { Product } from '@/types/showroom';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { formatINR, getAvailabilityLabel, getAvailabilityTone } from '@/lib/format';
import { buildProductWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';

export function ProductCard({ product }: { product: Product }) {
  const { settings, toggleShortlistItem, isShortlisted } = useShowroom();
  const [selectedColorId, setSelectedColorId] = useState<string>(
    product.colors[0]?.id ?? ''
  );

  const primaryImage =
    product.images.find((img) => img.isPrimary)?.imageUrl ||
    product.images[0]?.imageUrl ||
    '/images/sofas/l-shaped-chenille.jpg';

  const activeColor =
    product.colors.find((c) => c.id === selectedColorId) ?? product.colors[0];

  const effectiveAvailability = activeColor?.availability ?? product.availability;
  const effectiveStock =
    activeColor !== undefined ? activeColor.stockCount : product.stockCount;

  const waHref = buildProductWhatsAppUrl({
    productName: product.name,
    productCode: product.productCode,
    productSlug: product.slug,
    selectedColor: activeColor?.name,
    settings,
  });

  const telHref = buildTelHref(settings.phoneNumber);
  const shortlisted = isShortlisted(product.id);

  return (
    <article className="group flex flex-col border border-[#DED8CE] bg-white transition-colors hover:border-[#A99C8B]">
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE8DF]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImage}
            alt={product.images[0]?.altText || product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {product.isNewArrival && (
            <span className="bg-[#252525] px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-white uppercase">
              New Arrival
            </span>
          )}
          {product.isDemo && (
            <span className="border border-[#DED8CE] bg-[#F7F5F0]/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] text-[#5F5446] uppercase">
              Demo Showcase
            </span>
          )}
        </div>

        {/* Shortlist Toggle */}
        <button
          type="button"
          onClick={() =>
            toggleShortlistItem({
              id: product.id,
              productCode: product.productCode,
              slug: product.slug,
              name: product.name,
              imageUrl: primaryImage,
              selectedColor: activeColor?.name,
            })
          }
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center border transition-colors ${
            shortlisted
              ? 'border-[#626B54] bg-[#626B54] text-white'
              : 'border-[#DED8CE] bg-white/95 text-[#252525] hover:border-[#252525]'
          }`}
          aria-label={shortlisted ? 'Remove from shortlist' : 'Save to shortlist'}
          title={shortlisted ? 'Saved in shortlist' : 'Save to showroom shortlist'}
        >
          <Bookmark className="h-3.5 w-3.5" fill={shortlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium tracking-[0.14em] text-[#73695C] uppercase">
            {product.categoryName || 'Sofa Collection'} · {product.productCode}
          </span>
          <span
            className={`border px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] uppercase ${getAvailabilityTone(
              effectiveAvailability
            )}`}
          >
            {effectiveAvailability === 'in_stock' && effectiveStock > 0
              ? `In Stock (${effectiveStock})`
              : effectiveAvailability === 'made_to_order'
                ? 'Made to Order'
                : 'Out of Stock'}
          </span>
        </div>

        <Link href={`/products/${product.slug}`} className="mt-2 block">
          <h3 className="font-serif text-[22px] leading-snug text-[#252525] transition-colors group-hover:text-[#626B54]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4F4D49]">
          {product.shortDescription || product.description}
        </p>

        {/* Key Meta */}
        <div className="mt-3 space-y-1 border-t border-[#EDE8DF] pt-3 text-xs text-[#5F5446]">
          <p>
            <span className="font-medium text-[#252525]">Dimensions:</span>{' '}
            {product.dimensions}
          </p>
          {product.seatingCapacity && (
            <p>
              <span className="font-medium text-[#252525]">Capacity:</span>{' '}
              {product.seatingCapacity}
            </p>
          )}
        </div>

        {/* Colour Preference Swatches */}
        {product.colors.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] text-[#5F5446]">
              <span>
                Colour:{' '}
                <strong className="font-medium text-[#252525]">
                  {activeColor?.name}
                </strong>
              </span>
              {activeColor && (
                <span className="text-[11px]">
                  {getAvailabilityLabel(activeColor.availability, activeColor.stockCount)}
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {product.colors.map((color) => {
                const isSelected = color.id === activeColor?.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelectedColorId(color.id)}
                    className={`relative h-6 w-6 rounded-full border transition-transform ${
                      isSelected
                        ? 'scale-110 border-[#252525] ring-2 ring-[#252525] ring-offset-2'
                        : 'border-[#C9C1B4] hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={`${color.name} (${getAvailabilityLabel(
                      color.availability,
                      color.stockCount
                    )})`}
                    aria-label={`Select colour ${color.name}`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Pricing / Quotation Footer */}
        <div className="mt-auto pt-5">
          <div className="mb-3 flex items-baseline justify-between border-t border-[#EDE8DF] pt-3">
            {product.showPrice && product.price !== null ? (
              <div>
                <span className="text-[11px] tracking-[0.12em] text-[#73695C] uppercase">
                  Showroom Price
                </span>
                <p className="text-base font-semibold text-[#252525]">
                  {formatINR(product.price)}
                </p>
              </div>
            ) : (
              <div>
                <span className="text-[11px] tracking-[0.12em] text-[#73695C] uppercase">
                  Pricing &amp; Custom Quote
                </span>
                <a
                  href={telHref}
                  className="block text-sm font-medium text-[#252525] underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
                >
                  Contact {settings.phoneNumber} for Price
                </a>
              </div>
            )}
            <Link
              href={`/products/${product.slug}`}
              className="text-xs font-medium tracking-[0.1em] text-[#252525] uppercase underline decoration-[#DED8CE] underline-offset-4 hover:decoration-[#252525]"
            >
              Details
            </Link>
          </div>

          <div className="grid grid-cols-5 gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-3 inline-flex items-center justify-center gap-1.5 bg-[#626B54] px-3 py-2.5 text-[11px] font-medium tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#4E5642]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp Quote</span>
            </a>
            <a
              href={telHref}
              className="col-span-2 inline-flex items-center justify-center gap-1.5 border border-[#252525] bg-white px-3 py-2.5 text-[11px] font-medium tracking-[0.08em] text-[#252525] uppercase transition-colors hover:bg-[#EDE8DF]"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
