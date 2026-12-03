import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { getPublishedProducts, getShowroomSettings } from '@/services/showroom-service';
import { buildGeneralWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';
import { ProductCard } from '@/components/catalog/ProductCard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Home Furniture Collection',
  description:
    'Explore home furniture availability at SHIFA STORES Medavakkam, Chennai or contact +91 7299898688 for beds, dining tables, wardrobes, and coffee tables.',
};

const PLANNED_FURNITURE_CATEGORIES = [
  'Beds & Headboards',
  'Dining Tables & Chairs',
  'Wardrobes',
  'TV & Media Units',
  'Coffee & Centre Tables',
  'Mattresses',
  'Office Furniture',
  'Home Accent Furniture',
];

export default async function FurniturePage() {
  const [settings, { products }] = await Promise.all([
    getShowroomSettings(),
    getPublishedProducts('furniture'),
  ]);

  const telHref = buildTelHref(settings.phoneNumber);
  const waHref = buildGeneralWhatsAppUrl(
    `Hello ${settings.showroomName}, I would like to enquire about home furniture availability and pricing.`,
    settings
  );

  return (
    <div className="bg-[#F7F5F0] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
          {settings.showroomName} · Furniture Department
        </p>
        <h1 className="mt-2 font-serif text-4xl text-[#252525] sm:text-5xl">
          Home &amp; Living Furniture
        </h1>

        {products.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-[#DED8CE] bg-white p-8 sm:p-10">
            <h2 className="font-serif text-2xl text-[#252525] sm:text-3xl">
              Online Catalogue Currently Focused on Our Sofa Collection
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4F4D49]">
              As we expand our digital listings, our complete Sofa Collection is live online
              while furniture pieces are quoted directly from our Medavakkam showroom floor.
              Categories supported in our showroom and upcoming online catalogue include:
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PLANNED_FURNITURE_CATEGORIES.map((item) => (
                <div
                  key={item}
                  className="border border-[#EDE8DF] bg-[#F7F5F0] px-4 py-3 text-xs font-medium text-[#252525]"
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#626B54] px-5 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase hover:bg-[#4E5642]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enquire on WhatsApp</span>
              </a>
              <a
                href={telHref}
                className="inline-flex items-center gap-2 border border-[#252525] px-5 py-3 text-xs font-medium tracking-[0.1em] text-[#252525] uppercase hover:bg-[#EDE8DF]"
              >
                <Phone className="h-4 w-4" />
                <span>Call {settings.phoneNumber}</span>
              </a>
              <Link
                href="/sofas"
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-medium tracking-[0.1em] text-[#252525] uppercase underline underline-offset-4"
              >
                <span>Browse Sofa Collection</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
