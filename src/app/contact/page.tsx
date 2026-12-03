import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getHomepageContent, getShowroomSettings } from '@/services/showroom-service';
import { buildGeneralWhatsAppUrl, buildTelHref } from '@/lib/whatsapp';
import { EnquiryForm } from '@/components/contact/EnquiryForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact & Visit Showroom',
  description:
    'Visit SHIFA STORES at Perumbakkam Main Rd, Medavakkam, Chennai 600100. Open all days 10 AM – 10 PM. Call or WhatsApp +91 7299898688 for sofa pricing and custom orders.',
};

export default async function ContactPage() {
  const [settings, { sections }] = await Promise.all([
    getShowroomSettings(),
    getHomepageContent(),
  ]);
  const contactSec = sections.find((s) => s.sectionKey === 'contact_intro');
  const telHref = buildTelHref(settings.phoneNumber);
  const waHref = buildGeneralWhatsAppUrl(undefined, settings);

  return (
    <div className="bg-[#F7F5F0] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
            {contactSec?.subtitle || 'Showroom Concierge'}
          </p>
          <h1 className="mt-2 font-serif text-4xl text-[#252525] sm:text-5xl">
            {contactSec?.title || `Visit ${settings.showroomName} or Request a Quote`}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4F4D49]">
            {contactSec?.body ||
              'Speak directly with our Medavakkam showroom team for live sofa pricing, ready-stock colour availability, or custom dimension orders.'}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#DED8CE] bg-white p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#252525]">Direct Showroom Details</h2>

              <div className="mt-6 space-y-5 text-sm text-[#4F4D49]">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-[#73695C] uppercase">
                      Telephone &amp; WhatsApp
                    </p>
                    <a
                      href={telHref}
                      className="mt-1 block text-base font-medium text-[#252525] underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
                    >
                      {settings.phoneNumber}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-[#73695C] uppercase">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 block text-sm font-medium text-[#252525] hover:underline"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-[#73695C] uppercase">
                      Showroom Address
                    </p>
                    <p className="mt-1 leading-relaxed text-[#252525]">{settings.address}</p>
                    <a
                      href={settings.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] text-[#626B54] uppercase underline underline-offset-4 hover:text-[#252525]"
                    >
                      <span>Open Google Maps Directions</span>
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-[#73695C] uppercase">
                      Opening Hours
                    </p>
                    {settings.businessHours.map((row) => (
                      <p key={row.days} className="mt-1 text-[#252525]">
                        {row.days}: {row.hours}
                      </p>
                    ))}
                  </div>
                </div>

                {settings.socialLinks.instagram && (
                  <div className="flex items-start gap-3">
                    <svg
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#626B54]"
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
                    <div>
                      <p className="text-xs font-semibold tracking-[0.12em] text-[#73695C] uppercase">
                        Instagram
                      </p>
                      <a
                        href={settings.socialLinks.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block text-sm font-medium text-[#252525] underline decoration-[#A99C8B] underline-offset-4 hover:text-[#626B54]"
                      >
                        @shifastores
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#626B54] px-4 py-3 text-xs font-medium tracking-[0.08em] text-white uppercase hover:bg-[#4E5642]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Now</span>
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 border border-[#252525] bg-white px-4 py-3 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase hover:bg-[#EDE8DF]"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call Showroom</span>
                </a>
              </div>
            </div>

            <div className="border border-[#DED8CE] bg-white p-3">
              <div className="relative h-64 w-full overflow-hidden bg-[#EDE8DF]">
                <iframe
                  title="SHIFA STORES Medavakkam Showroom Location Map"
                  src="https://www.google.com/maps?q=438,+Perumbakkam+Main+Rd,+Jalladiampet,+Medavakkam,+Chennai,+Tamil+Nadu+600100&output=embed"
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="flex items-center justify-between px-2 pt-3 pb-1 text-xs">
                <span className="text-[#5F5446]">Perumbakkam Main Rd, Medavakkam</span>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#626B54] uppercase underline underline-offset-4"
                >
                  Launch Maps App
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
}
