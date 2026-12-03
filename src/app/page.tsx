import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Clock,
  Layers,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Ruler,
  Shield,
} from 'lucide-react';
import {
  getCategories,
  getHomepageContent,
  getPublishedProducts,
  getShowroomSettings,
} from '@/services/showroom-service';
import { SITE_URL } from '@/config/showroom';
import { buildGeneralWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';
import { ProductCard } from '@/components/catalog/ProductCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [
    settings,
    sofaCategories,
    { products: sofas, isUsingDemoData },
    { sections, banners },
  ] = await Promise.all([
    getShowroomSettings(),
    getCategories('sofa'),
    getPublishedProducts('sofa'),
    getHomepageContent(),
  ]);

  const heroSection = sections.find((s) => s.sectionKey === 'hero');
  const heroTitle =
    heroSection?.title || 'Bespoke Sofas Tailored to Your Living Space.';
  const heroSubtitle =
    heroSection?.subtitle || `${settings.showroomName} · Medavakkam, Chennai`;
  const heroBody =
    heroSection?.body ||
    'Explore ready-stock and custom-made 1-seater, 2-seater, 3-seater, L-shaped, U-shaped, recliner, and sleeper sofas. Select your fabric and colour preference—then enquire directly with our showroom for pricing.';
  const heroImage = heroSection?.imageUrl || '/images/sofas/hero-living-room.jpg';

  const featuredSofas = sofas.filter((p) => p.isFeatured).slice(0, 6);
  const bestSellers = sofas.filter((p) => p.isBestSeller).slice(0, 3);
  const newArrivals = sofas.filter((p) => p.isNewArrival).slice(0, 3);
  const topCategories = sofaCategories.filter((c) => !c.parentId);

  const telHref = buildTelHref(settings.phoneNumber);
  const waHref = buildGeneralWhatsAppUrl(
    `Hello ${settings.showroomName}, I would like to explore your sofa collections and request a quotation.`,
    settings
  );

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    name: settings.showroomName,
    description: settings.tagline,
    url: SITE_URL,
    telephone: settings.phoneNumber,
    email: settings.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No. 4, Bus Stop, 438, Perumbakkam Main Rd, Jalladiampet, Puthu Nagar',
      addressLocality: 'Medavakkam, Chennai',
      addressRegion: 'Tamil Nadu',
      postalCode: '600100',
      addressCountry: 'IN',
    },
    openingHours: 'Mo-Su 10:00-22:00',
    hasMap: settings.googleMapsUrl,
    sameAs: settings.socialLinks.instagram ? [settings.socialLinks.instagram] : [],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      {/* 1. HERO SECTION */}
      <section className="border-b border-[#DED8CE] bg-[#F7F5F0]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between px-4 py-12 sm:px-6 lg:col-span-5 lg:px-8 lg:py-16">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#626B54] uppercase">
                {heroSubtitle}
              </p>
              <h1 className="mt-4 font-serif text-4xl leading-[1.08] font-medium text-[#252525] sm:text-5xl lg:text-[54px]">
                {heroTitle}
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#4F4D49]">
                {heroBody}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={heroSection?.ctaHref || '/sofas'}
                  className="inline-flex items-center gap-2 bg-[#252525] px-6 py-3.5 text-xs font-medium tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#3A3834]"
                >
                  <span>{heroSection?.ctaLabel || 'Explore Sofas'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#626B54] px-6 py-3.5 text-xs font-medium tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#4E5642]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#DED8CE] pt-6 text-xs text-[#4F4D49]">
              <div>
                <p className="font-semibold tracking-[0.12em] text-[#252525] uppercase">
                  Showroom Timings
                </p>
                <p className="mt-1">
                  {settings.businessHours[0]?.days}: {settings.businessHours[0]?.hours}
                </p>
              </div>
              <div>
                <p className="font-semibold tracking-[0.12em] text-[#252525] uppercase">
                  Direct Price Desk
                </p>
                <a
                  href={telHref}
                  className="mt-1 inline-block font-medium text-[#252525] underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
                >
                  {settings.phoneNumber}
                </a>
              </div>
            </div>
          </div>

          <div className="relative min-h-[340px] border-t border-[#DED8CE] bg-[#EDE8DF] lg:col-span-7 lg:min-h-[600px] lg:border-t-0 lg:border-l">
            <Image
              src={heroImage}
              alt="SHIFA STORES luxury curved oatmeal linen sofa in an architectural living room"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-3 border border-[#DED8CE] bg-[#F7F5F0]/92 px-4 py-3 backdrop-blur-sm sm:right-6 sm:bottom-6 sm:left-6">
              <div>
                <p className="text-[10px] font-medium tracking-[0.16em] text-[#73695C] uppercase">
                  Medavakkam Flagship Showroom
                </p>
                <p className="text-xs font-medium text-[#252525]">
                  80+ Fabric &amp; Colour Swatches · Custom Sizes Available
                </p>
              </div>
              <Link
                href="/sofas?category=l-shaped-sofas"
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.1em] text-[#626B54] uppercase hover:text-[#252525]"
              >
                <span>View L-Shaped Series</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SOFA SILHOUETTE DIRECTORY */}
      <section className="border-b border-[#DED8CE] bg-[#EDE8DF]/55 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
                Primary Catalogue
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#252525] sm:text-4xl">
                Explore by Sofa Silhouette
              </h2>
            </div>
            <Link
              href="/sofas"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#252525] uppercase underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
            >
              <span>Browse All {topCategories.length} Categories</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {topCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/sofas?category=${cat.slug}`}
                className="group flex flex-col justify-between border border-[#DED8CE] bg-white p-4 transition-colors hover:border-[#252525]"
              >
                <span className="font-serif text-xl text-[#252525] group-hover:text-[#626B54]">
                  {cat.name}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.1em] text-[#73695C] uppercase group-hover:text-[#252525]">
                  <span>View Models</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED SOFA COLLECTIONS */}
      <section className="border-b border-[#DED8CE] bg-[#F7F5F0] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
                Curated Highlights
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#252525] sm:text-4xl">
                Featured Sofa Editions
              </h2>
              {isUsingDemoData && (
                <p className="mt-2 text-xs text-[#73695C]">
                  Items marked <strong>Demo Showcase</strong> are sample catalogue layouts—add
                  or replace live showroom inventory anytime via the Admin Dashboard.
                </p>
              )}
            </div>
            <Link
              href="/sofas"
              className="inline-flex items-center gap-2 border border-[#252525] bg-white px-5 py-2.5 text-xs font-medium tracking-[0.1em] text-[#252525] uppercase transition-colors hover:bg-[#252525] hover:text-white"
            >
              <span>Open Full Sofa Catalogue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredSofas.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. BEST-SELLING SOFAS */}
      {bestSellers.length > 0 && (
        <section className="border-b border-[#DED8CE] bg-[#EDE8DF]/40 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
                  Most Requested in Medavakkam
                </p>
                <h2 className="mt-2 font-serif text-3xl text-[#252525] sm:text-4xl">
                  Best-Selling Sofas
                </h2>
              </div>
              <Link
                href="/sofas"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#252525] uppercase underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
              >
                <span>Compare All Models</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. PROMOTIONAL BANNERS (CMS-Driven) */}
      {banners.map((banner) => (
        <section
          key={banner.id}
          className="border-b border-[#DED8CE] bg-[#252525] text-[#EDE8DF]"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[320px] bg-[#363430] lg:col-span-6 lg:min-h-[460px]">
              <Image
                src={banner.imageUrl || '/images/sofas/showroom-interior.jpg'}
                alt={banner.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:col-span-6 lg:px-14 lg:py-16">
              {banner.badgeText && (
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#A99C8B] uppercase">
                  {banner.badgeText}
                </p>
              )}
              <h2 className="mt-3 font-serif text-3xl leading-tight text-white sm:text-4xl">
                {banner.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#D4CDC1]">
                {banner.subtitle}
              </p>

              <ul className="mt-6 grid grid-cols-1 gap-3 text-sm text-[#EDE8DF] sm:grid-cols-2">
                <li className="flex items-center gap-2.5">
                  <Palette className="h-4 w-4 text-[#A99C8B]" />
                  <span>80+ Fabric &amp; Colour Swatches</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Ruler className="h-4 w-4 text-[#A99C8B]" />
                  <span>Exact Room-Width Scaling</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4 text-[#A99C8B]" />
                  <span>40D HR &amp; Orthopaedic Cores</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#A99C8B]" />
                  <span>Left / Right Chaise Choice</span>
                </li>
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={banner.ctaHref || '/sofas?category=custom-made-sofas'}
                  className="inline-flex items-center gap-2 bg-white px-5 py-3 text-xs font-medium tracking-[0.1em] text-[#252525] uppercase transition-colors hover:bg-[#EDE8DF]"
                >
                  <span>{banner.ctaLabel || 'Explore Custom Program'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={buildGeneralWhatsAppUrl(
                    `Hello ${settings.showroomName}, I would like to customize a sofa with specific room dimensions and fabric colour preferences.`,
                    settings
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#626B54] bg-[#626B54] px-5 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#4E5642]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Request Custom Quote</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* 6. NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="border-b border-[#DED8CE] bg-[#F7F5F0] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
                  Just In Showroom
                </p>
                <h2 className="mt-2 font-serif text-3xl text-[#252525] sm:text-4xl">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/sofas"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#252525] uppercase underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
              >
                <span>View All Models</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. WHY CHOOSE SHIFA STORES */}
      <section className="border-b border-[#DED8CE] bg-[#EDE8DF]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
              Craftsmanship &amp; Showroom Promise
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#252525] sm:text-4xl">
              Why Families Across Chennai Choose {settings.showroomName}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Shield,
                title: 'Seasoned Hardwood Frames',
                body: 'Built on kiln-dried Neem and Teak internal structures engineered to withstand humid coastal climates without warping.',
              },
              {
                icon: Layers,
                title: 'High-Resilience Cushioning',
                body: '40-density HR foam, pocket-spring cores, and tailored orthopaedic options tested in person at our showroom.',
              },
              {
                icon: Palette,
                title: 'Direct Swatch & Colour Matching',
                body: 'Inspect real linen, velvet, bouclé, and leatherette textures in natural light and check ready stock per colour.',
              },
              {
                icon: Phone,
                title: 'Transparent Direct Quotations',
                body: 'No inflated online markups or blind checkouts—speak directly with our showroom specialists on WhatsApp or call.',
              },
            ].map((item) => (
              <div key={item.title} className="border border-[#DED8CE] bg-white p-6">
                <item.icon className="h-5 w-5 text-[#626B54]" />
                <h3 className="mt-4 font-serif text-2xl text-[#252525]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F4D49]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FURNITURE & ELECTRONICS CATEGORIES */}
      <section className="border-b border-[#DED8CE] bg-[#F7F5F0] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between border border-[#DED8CE] bg-white p-7">
              <div>
                <p className="text-[11px] font-medium tracking-[0.18em] text-[#73695C] uppercase">
                  Showroom Department
                </p>
                <h3 className="mt-2 font-serif text-2xl text-[#252525]">
                  Home &amp; Dining Furniture
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F4D49]">
                  Beds, dining tables, wardrobes, TV units, coffee tables, mattresses, and
                  office furniture—browse live additions or enquire directly with our
                  Medavakkam floor team.
                </p>
              </div>
              <Link
                href="/furniture"
                className="mt-5 inline-flex items-center gap-2 text-xs font-medium tracking-[0.1em] text-[#252525] uppercase underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
              >
                <span>Open Furniture Catalogue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between border border-[#DED8CE] bg-white p-7">
              <div>
                <p className="text-[11px] font-medium tracking-[0.18em] text-[#73695C] uppercase">
                  Showroom Department
                </p>
                <h3 className="mt-2 font-serif text-2xl text-[#252525]">
                  Home Electronics &amp; Appliances
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F4D49]">
                  Televisions, refrigerators, washing machines, and air conditioners—check
                  live showroom appliances or request combo pricing on WhatsApp.
                </p>
              </div>
              <Link
                href="/electronics"
                className="mt-5 inline-flex items-center gap-2 text-xs font-medium tracking-[0.1em] text-[#252525] uppercase underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
              >
                <span>Open Electronics Catalogue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. SHOWROOM LOCATION & VISIT BLOCK */}
      <section className="bg-[#EDE8DF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border border-[#DED8CE] bg-white p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
                Visit Our Showroom
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#252525] sm:text-4xl">
                {settings.showroomName} — Medavakkam, Chennai
              </h2>
              <div className="mt-6 space-y-4 text-sm text-[#4F4D49]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]" />
                  <span>{settings.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]" />
                  <span>
                    {settings.businessHours[0]?.days}: {settings.businessHours[0]?.hours}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#626B54]" />
                  <a
                    href={telHref}
                    className="font-medium text-[#252525] underline decoration-[#A99C8B] underline-offset-4"
                  >
                    {settings.phoneNumber}
                  </a>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#252525] px-5 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase hover:bg-[#3A3834]"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Open in Google Maps</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#626B54] px-5 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase hover:bg-[#4E5642]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp for Directions &amp; Quote</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between border-t border-[#DED8CE] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[#73695C] uppercase">
                  How Showroom Quotations Work
                </p>
                <ol className="mt-4 space-y-3 text-sm text-[#4F4D49]">
                  <li>
                    <strong className="text-[#252525]">1. Choose Your Silhouette:</strong>{' '}
                    Browse 1-seater to U-shaped and recliner models online.
                  </li>
                  <li>
                    <strong className="text-[#252525]">2. Pick Colour &amp; Fabric:</strong>{' '}
                    Select ready-stock colours or request custom upholstery.
                  </li>
                  <li>
                    <strong className="text-[#252525]">3. Instant WhatsApp or Call Quote:</strong>{' '}
                    Tap WhatsApp or call {settings.phoneNumber} to confirm pricing and
                    delivery timelines.
                  </li>
                </ol>
              </div>
              <Link
                href="/contact"
                className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#252525] uppercase underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
              >
                <span>Open Full Contact &amp; Enquiry Page</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
