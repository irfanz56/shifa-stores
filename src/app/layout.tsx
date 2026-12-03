import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import './globals.css';
import { DEFAULT_SHOWROOM_SETTINGS, SITE_URL } from '@/config/showroom';
import { getShowroomSettings } from '@/services/showroom-service';
import { ShowroomProvider } from '@/components/providers/ShowroomProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ShortlistDrawer } from '@/components/layout/ShortlistDrawer';
import { FloatingConcierge } from '@/components/layout/FloatingConcierge';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${DEFAULT_SHOWROOM_SETTINGS.showroomName} | Bespoke Sofas & Living Showroom in Medavakkam, Chennai`,
    template: `%s | ${DEFAULT_SHOWROOM_SETTINGS.showroomName}`,
  },
  description:
    'Explore handcrafted 1-seater, 2-seater, 3-seater, L-shaped, U-shaped, recliner, and custom-made sofas at SHIFA STORES, Medavakkam, Chennai. Contact +91 7299898688 on WhatsApp or call for pricing and customization.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: DEFAULT_SHOWROOM_SETTINGS.showroomName,
    title: `${DEFAULT_SHOWROOM_SETTINGS.showroomName} — Bespoke Sofa Showroom, Medavakkam`,
    description:
      'Discover custom-tailored sofas, fabric swatches, and living room seating at SHIFA STORES, Perumbakkam Main Rd, Medavakkam.',
    images: [{ url: '/images/sofas/hero-living-room.jpg', width: 1200, height: 675 }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getShowroomSettings();

  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#F7F5F0] text-[#252525]">
        <ShowroomProvider initialSettings={settings}>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <ShortlistDrawer />
          <FloatingConcierge />
        </ShowroomProvider>
      </body>
    </html>
  );
}
