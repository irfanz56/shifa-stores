'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Bookmark,
  Check,
  ChevronRight,
  Maximize2,
  MessageCircle,
  Phone,
  Ruler,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Product } from '@/types/showroom';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { formatINR, getAvailabilityLabel, getAvailabilityTone } from '@/lib/format';
import { buildProductWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';
import { ProductCard } from './ProductCard';

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { settings, toggleShortlistItem, isShortlisted } = useShowroom();

  const sortedImages =
    product.images.length > 0
      ? product.images
      : [
          {
            id: 'fallback',
            productId: product.id,
            imageUrl: '/images/sofas/l-shaped-chenille.jpg',
            altText: product.name,
            angleLabel: 'Showroom View',
            isPrimary: true,
            sortOrder: 0,
          },
        ];

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const [selectedColorId, setSelectedColorId] = useState<string>(
    product.colors[0]?.id ?? ''
  );
  const [selectedFabric, setSelectedFabric] = useState(
    product.customizations.fabrics[0] ?? product.materials[0] ?? ''
  );
  const [selectedConfig, setSelectedConfig] = useState(
    product.customizations.seatingConfigs[0] ?? ''
  );
  const [selectedFirmness, setSelectedFirmness] = useState(
    product.customizations.cushionFirmness[0] ?? ''
  );
  const [selectedLegFinish, setSelectedLegFinish] = useState(
    product.customizations.legFinishes[0] ?? ''
  );
  const [dynamicSelections, setDynamicSelections] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    (product.assignedCustomizationGroups ?? []).forEach((grp) => {
      if (grp.options[0]) {
        initial[grp.name] = grp.options[0].optionName;
      }
    });
    return initial;
  });
  const [customNote, setCustomNote] = useState('');

  const activeImage = sortedImages[activeImgIdx] ?? sortedImages[0];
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
    selectedFabric,
    selectedConfig,
    selectedFirmness,
    selectedLegFinish,
    dynamicSelections,
    customNote,
    settings,
  });

  const telHref = buildTelHref(settings.phoneNumber);
  const shortlisted = isShortlisted(product.id);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  const structuredSpecs = [
    { label: 'Product ID / SKU', value: product.productCode },
    ...(product.brand ? [{ label: 'Brand', value: product.brand }] : []),
    { label: 'Dimensions', value: product.dimensions },
    ...(product.lengthCm ? [{ label: 'Length', value: product.lengthCm }] : []),
    ...(product.widthCm ? [{ label: 'Width', value: product.widthCm }] : []),
    ...(product.heightCm ? [{ label: 'Height', value: product.heightCm }] : []),
    ...(product.depthCm ? [{ label: 'Depth', value: product.depthCm }] : []),
    ...(product.weightKg ? [{ label: 'Weight', value: product.weightKg }] : []),
    ...(product.seatingCapacity
      ? [{ label: 'Seating Capacity', value: product.seatingCapacity }]
      : []),
    ...(product.frameMaterial
      ? [{ label: 'Frame Material', value: product.frameMaterial }]
      : []),
    ...(product.upholsteryMaterial
      ? [{ label: 'Upholstery Material', value: product.upholsteryMaterial }]
      : []),
    ...(product.foamType ? [{ label: 'Foam / Core', value: product.foamType }] : []),
    ...(product.fabricType ? [{ label: 'Fabric Type', value: product.fabricType }] : []),
    ...(product.finish ? [{ label: 'Finish', value: product.finish }] : []),
    ...(product.warrantyInfo
      ? [{ label: 'Warranty', value: product.warrantyInfo }]
      : []),
    ...(product.countryOfManufacture
      ? [{ label: 'Origin', value: product.countryOfManufacture }]
      : []),
    ...product.specifications,
  ];

  return (
    <div className="bg-[#F7F5F0] pb-24 lg:pb-16">
      <div className="border-b border-[#DED8CE] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3.5 text-xs text-[#73695C] sm:px-6 lg:px-8">
          <Link href="/" className="hover:text-[#252525]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/sofas" className="hover:text-[#252525]">
            Sofa Collection
          </Link>
          {product.categorySlug && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/sofas?category=${product.categorySlug}`}
                className="hover:text-[#252525]"
              >
                {product.categoryName}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-[#252525]">{product.name}</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery & Specifications */}
          <div className="lg:col-span-7">
            <div
              className="group relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden border border-[#DED8CE] bg-[#EDE8DF]"
              onMouseEnter={() => setHoverZoom(true)}
              onMouseLeave={() => setHoverZoom(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setZoomOpen(true)}
              role="button"
              tabIndex={0}
              aria-label="Zoom product photograph"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setZoomOpen(true);
              }}
            >
              <Image
                src={activeImage.imageUrl}
                alt={activeImage.altText || product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-200"
                style={
                  hoverZoom
                    ? {
                        transform: 'scale(1.55)',
                        transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      }
                    : undefined
                }
              />
              <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 border border-[#DED8CE] bg-white/95 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[#252525] uppercase">
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Click to Enlarge</span>
              </span>
              <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
                {product.isBestSeller && (
                  <span className="bg-[#626B54] px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-white uppercase">
                    Best Seller
                  </span>
                )}
                {product.isDemo && (
                  <span className="border border-[#DED8CE] bg-[#F7F5F0]/95 px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-[#5F5446] uppercase">
                    Demo Showcase Model
                  </span>
                )}
              </div>
            </div>

            {sortedImages.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {sortedImages.map((img, index) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImgIdx(index)}
                    className={`relative aspect-[4/3] overflow-hidden border bg-[#EDE8DF] ${
                      index === activeImgIdx
                        ? 'border-[#252525] ring-1 ring-[#252525]'
                        : 'border-[#DED8CE] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img.imageUrl}
                      alt={img.altText || `${product.name} view ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-10 border border-[#DED8CE] bg-white p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#252525]">
                Dimensions &amp; Craftsmanship Specifications
              </h2>
              <dl className="mt-5 divide-y divide-[#EDE8DF] text-sm">
                {structuredSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3"
                  >
                    <dt className="font-medium text-[#73695C]">{spec.label}</dt>
                    <dd className="text-[#252525] sm:col-span-2">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right: Customization, Stock & Quotation */}
          <div className="lg:col-span-5">
            <div className="border border-[#DED8CE] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium tracking-[0.14em] text-[#73695C] uppercase">
                  {product.categoryName || 'Sofa'} · ID: {product.productCode}
                </span>
                <span
                  className={`border px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] uppercase ${getAvailabilityTone(
                    effectiveAvailability
                  )}`}
                >
                  {getAvailabilityLabel(effectiveAvailability, effectiveStock)}
                </span>
              </div>

              <h1 className="mt-3 font-serif text-3xl leading-tight text-[#252525] sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#4F4D49]">
                {product.description}
              </p>

              {/* Price / Direct Phone Desk */}
              <div className="mt-6 border-y border-[#EDE8DF] py-4">
                {product.showPrice && product.price !== null ? (
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-[#73695C] uppercase">
                      Showroom Starting Price
                    </p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <p className="font-serif text-3xl text-[#252525]">
                        {formatINR(product.price)}
                      </p>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <p className="text-sm text-[#73695C] line-through">
                          {formatINR(product.originalPrice)}
                        </p>
                      )}
                      {product.discountPercentage && product.discountPercentage > 0 && (
                        <span className="bg-[#626B54]/15 px-2 py-0.5 text-[11px] font-semibold text-[#47503B]">
                          {product.discountPercentage}% Off
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-[#73695C] uppercase">
                      Price &amp; Showroom Quotation
                    </p>
                    <a
                      href={telHref}
                      className="mt-1 inline-flex items-center gap-2 text-lg font-medium text-[#252525] underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
                    >
                      <Phone className="h-4 w-4 text-[#626B54]" />
                      <span>Contact {settings.phoneNumber} for Price</span>
                    </a>
                    <p className="mt-1 text-xs text-[#5F5446]">
                      Tap WhatsApp or Call below to receive today&apos;s showroom price for your
                      selected colour &amp; customization.
                    </p>
                  </div>
                )}
              </div>

              {/* 1. Colour Preference & Live Stock */}
              {product.colors.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold tracking-[0.1em] text-[#252525] uppercase">
                      1. Colour Preference
                    </span>
                    <span className="text-[#5F5446]">
                      {activeColor?.name} —{' '}
                      <strong>
                        {getAvailabilityLabel(
                          activeColor?.availability ?? product.availability,
                          activeColor?.stockCount
                        )}
                      </strong>
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {product.colors.map((color) => {
                      const active = color.id === activeColor?.id;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => setSelectedColorId(color.id)}
                          className={`flex items-center gap-2.5 border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-[#252525] bg-[#F7F5F0]'
                              : 'border-[#DED8CE] bg-white hover:border-[#A99C8B]'
                          }`}
                        >
                          <span
                            className="h-5 w-5 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: color.hex }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-[#252525]">
                              {color.name}
                            </p>
                            <p className="truncate text-[10px] text-[#73695C]">
                              {color.availability === 'in_stock' ||
                              color.availability === 'available'
                                ? `${color.stockCount} in stock`
                                : color.availability === 'made_to_order'
                                  ? 'Made to order'
                                  : 'Out of stock'}
                            </p>
                          </div>
                          {active && <Check className="h-3.5 w-3.5 text-[#626B54]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Product-Specific Customizations */}
              {product.customizations.fabrics.length > 0 && (
                <div className="mt-6">
                  <label
                    htmlFor="custom-fabric"
                    className="block text-xs font-semibold tracking-[0.1em] text-[#252525] uppercase"
                  >
                    2. Upholstery / Fabric Selection
                  </label>
                  <select
                    id="custom-fabric"
                    value={selectedFabric}
                    onChange={(e) => setSelectedFabric(e.target.value)}
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    {product.customizations.fabrics.map((fabric) => (
                      <option key={fabric} value={fabric}>
                        {fabric}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {product.customizations.seatingConfigs.length > 0 && (
                <div className="mt-5">
                  <label
                    htmlFor="custom-config"
                    className="block text-xs font-semibold tracking-[0.1em] text-[#252525] uppercase"
                  >
                    3. Seating &amp; Layout Configuration
                  </label>
                  <select
                    id="custom-config"
                    value={selectedConfig}
                    onChange={(e) => setSelectedConfig(e.target.value)}
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    {product.customizations.seatingConfigs.map((cfg) => (
                      <option key={cfg} value={cfg}>
                        {cfg}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Reusable Assigned Customization Groups (Admin-Assigned) */}
              {(product.assignedCustomizationGroups ?? []).map((grp) => (
                <div key={grp.id} className="mt-5">
                  <label className="block text-xs font-semibold tracking-[0.1em] text-[#252525] uppercase">
                    {grp.name}
                  </label>
                  <select
                    value={dynamicSelections[grp.name] ?? ''}
                    onChange={(e) =>
                      setDynamicSelections((prev) => ({
                        ...prev,
                        [grp.name]: e.target.value,
                      }))
                    }
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    {grp.options.map((opt) => (
                      <option key={opt.id} value={opt.optionName}>
                        {opt.optionName}
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {product.customizations.cushionFirmness.length > 0 && (
                  <div>
                    <label
                      htmlFor="custom-firmness"
                      className="block text-xs font-semibold tracking-[0.1em] text-[#252525] uppercase"
                    >
                      Cushion Comfort
                    </label>
                    <select
                      id="custom-firmness"
                      value={selectedFirmness}
                      onChange={(e) => setSelectedFirmness(e.target.value)}
                      className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs text-[#252525] outline-none focus:border-[#626B54]"
                    >
                      {product.customizations.cushionFirmness.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {product.customizations.legFinishes.length > 0 && (
                  <div>
                    <label
                      htmlFor="custom-leg"
                      className="block text-xs font-semibold tracking-[0.1em] text-[#252525] uppercase"
                    >
                      Leg / Base Finish
                    </label>
                    <select
                      id="custom-leg"
                      value={selectedLegFinish}
                      onChange={(e) => setSelectedLegFinish(e.target.value)}
                      className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs text-[#252525] outline-none focus:border-[#626B54]"
                    >
                      {product.customizations.legFinishes.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {product.customizations.allowsCustomDimensions && (
                <div className="mt-5">
                  <label
                    htmlFor="custom-note"
                    className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.1em] text-[#252525] uppercase"
                  >
                    <Ruler className="h-3.5 w-3.5 text-[#626B54]" />
                    <span>Custom Width / Chaise Note (Optional)</span>
                  </label>
                  <input
                    id="custom-note"
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="e.g. Wall length 9.5 ft, prefer right-side chaise"
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  />
                </div>
              )}

              <div className="mt-7 space-y-3">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2.5 bg-[#626B54] px-5 py-4 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#4E5642]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Get a Quote on WhatsApp</span>
                </a>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={telHref}
                    className="flex items-center justify-center gap-2 border border-[#252525] bg-white px-4 py-3 text-xs font-semibold tracking-[0.1em] text-[#252525] uppercase transition-colors hover:bg-[#EDE8DF]"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Showroom</span>
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      toggleShortlistItem({
                        id: product.id,
                        productCode: product.productCode,
                        slug: product.slug,
                        name: product.name,
                        imageUrl: sortedImages[0].imageUrl,
                        selectedColor: activeColor?.name,
                        selectedFabric,
                      })
                    }
                    className={`flex items-center justify-center gap-2 border px-4 py-3 text-xs font-semibold tracking-[0.1em] uppercase transition-colors ${
                      shortlisted
                        ? 'border-[#626B54] bg-[#626B54]/10 text-[#47503B]'
                        : 'border-[#DED8CE] bg-[#F7F5F0] text-[#252525] hover:border-[#252525]'
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={shortlisted ? 'currentColor' : 'none'}
                    />
                    <span>{shortlisted ? 'Shortlisted' : 'Shortlist'}</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 border-t border-[#EDE8DF] pt-4 text-xs text-[#5F5446]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]" />
                <span>
                  Inspect live fabric swatches in person at {settings.showroomName},{' '}
                  {settings.cityStatePin}.
                </span>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-[#DED8CE] pt-12">
            <h2 className="font-serif text-3xl text-[#252525]">
              Related Sofa Silhouettes
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#DED8CE] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 bg-[#626B54] px-4 py-3 text-xs font-semibold tracking-[0.08em] text-white uppercase"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp Quote</span>
          </a>
          <a
            href={telHref}
            className="flex items-center justify-center gap-2 border border-[#252525] bg-white px-4 py-3 text-xs font-semibold tracking-[0.08em] text-[#252525] uppercase"
          >
            <Phone className="h-4 w-4" />
            <span>Call</span>
          </a>
        </div>
      </div>

      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product photograph"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center bg-white text-[#252525]"
            aria-label="Close zoomed photograph"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="relative h-[78vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeImage.imageUrl}
              alt={activeImage.altText || product.name}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
