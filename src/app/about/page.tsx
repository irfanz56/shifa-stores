import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getHomepageContent, getShowroomSettings } from '@/services/showroom-service';
import { buildGeneralWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Our Showroom',
  description:
    'Learn about SHIFA STORES on Perumbakkam Main Rd, Medavakkam, Chennai — bespoke sofas, upholstery craftsmanship, and personal showroom consultation.',
};

export default async function AboutPage() {
  const [settings, { sections }] = await Promise.all([
    getShowroomSettings(),
    getHomepageContent(),
  ]);

  const aboutSec = sections.find((s) => s.sectionKey === 'about_intro');
  const telHref = buildTelHref(settings.phoneNumber);
  const waHref = buildGeneralWhatsAppUrl(undefined, settings);

  return (
    <div className="bg-[#F7F5F0]">
      <section className="border-b border-[#DED8CE] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
                {aboutSec?.subtitle || `About ${settings.showroomName}`}
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-tight text-[#252525] sm:text-5xl">
                {aboutSec?.title ||
                  'A Neighbourhood Showroom Built Around Honest Craft & Comfort.'}
              </h1>
              <p className="mt-5 text-base leading-relaxed text-[#4F4D49]">
                {aboutSec?.body ||
                  `Located at ${settings.address}, ${settings.showroomName} helps homeowners discover and tailor sofas that fit real Indian living rooms.`}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#4F4D49]">
                Instead of impersonal checkout carts, we believe choosing a sofa requires
                comparing fabric textures, checking foam bounce, confirming colour stock, and
                discussing room proportions directly with knowledgeable specialists.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/sofas"
                  className="inline-flex items-center gap-2 bg-[#252525] px-5 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase hover:bg-[#3A3834]"
                >
                  <span>Browse Sofa Collection</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#626B54] px-5 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase hover:bg-[#4E5642]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="relative aspect-[4/3] border border-[#DED8CE] bg-[#EDE8DF] lg:col-span-6">
              <Image
                src={aboutSec?.imageUrl || '/images/sofas/showroom-interior.jpg'}
                alt="Inside SHIFA STORES Sofa Showroom in Medavakkam"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#DED8CE] bg-[#EDE8DF]/55 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl text-[#252525] sm:text-4xl">
            How We Stand Behind Every Sofa
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: 'Structural Timber Integrity',
                body: 'Every frame is constructed with seasoned hardwood, corner-blocked joinery, and heavy-gauge suspension webbing for long-term daily seating.',
              },
              {
                title: 'Tailored Upholstery & Colours',
                body: 'Choose from breathable textured linen, matte velvet, bouclé, spill-resistant suede, or durable leatherette in shades matched to your interiors.',
              },
              {
                title: 'Personal Showroom Consultation',
                body: `Open 7 days a week. Call ${settings.phoneNumber} or visit us on Perumbakkam Main Rd for transparent quotations.`,
              },
            ].map((item) => (
              <div key={item.title} className="border border-[#DED8CE] bg-white p-7">
                <CheckCircle2 className="h-5 w-5 text-[#626B54]" />
                <h3 className="mt-4 font-serif text-2xl text-[#252525]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F4D49]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
                Showroom Preview
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#252525]">
                Selected Living Settings
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#DED8CE] bg-white px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase hover:border-[#252525]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#626B54]" />
                <span>View Showroom Map</span>
              </a>
              <a
                href={telHref}
                className="inline-flex items-center gap-2 bg-[#252525] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-white uppercase"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call {settings.phoneNumber}</span>
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                src: '/images/sofas/l-shaped-chenille.jpg',
                caption: 'L-Shaped Corner & Plinth Series',
              },
              {
                src: '/images/sofas/three-seater-velvet.jpg',
                caption: 'Tailored 3-Seater Matte Velvet Editions',
              },
              {
                src: '/images/sofas/u-shaped-sectional.jpg',
                caption: 'Spacious U-Shaped Living Hall Sectionals',
              },
            ].map((photo) => (
              <figure key={photo.src} className="border border-[#DED8CE] bg-white">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EDE8DF]">
                  <Image
                    src={photo.src}
                    alt={photo.caption}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs font-medium tracking-[0.06em] text-[#4F4D49] uppercase">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
