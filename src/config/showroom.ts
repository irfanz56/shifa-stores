import type { ShowroomSettings } from '@/types/showroom';

/**
 * Central business configuration for SHIFA STORES.
 * All WhatsApp links, telephone links, currency formatting, and showroom details
 * derive from this configuration (and can be overridden live via Supabase `showroom_settings`).
 */
export const DEFAULT_SHOWROOM_SETTINGS: ShowroomSettings = {
  id: 'default-shifa-stores',
  showroomName: 'SHIFA STORES',
  tagline: 'Bespoke Sofas & Crafted Living Spaces',
  logoUrl: null,
  whatsappNumber: '+91 7299898688',
  phoneNumber: '+91 7299898688',
  email: 'info.shifastores@gmail.com',
  address:
    'No. 4, Bus Stop, 438, Perumbakkam Main Rd, Jalladiampet, Puthu Nagar, Medavakkam, Tamil Nadu 600100',
  cityStatePin: 'Medavakkam, Chennai, Tamil Nadu 600100',
  googleMapsUrl: 'https://maps.app.goo.gl/32p6KsiXYNn5FxP38',
  businessHours: [
    {
      days: 'Monday – Sunday (All Days)',
      hours: '10:00 AM – 10:00 PM',
    },
  ],
  socialLinks: {
    instagram: 'https://www.instagram.com/shifastores?cnvx=MWJ5aDkwaXFoOGc4bw==',
    facebook: '',
    youtube: '',
  },
  currency: 'INR',
  currencySymbol: '₹',
};

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://shifastores.in';

export const SOFA_SUBCATEGORY_SLUGS = [
  '1-seater-sofas',
  '2-seater-sofas',
  '3-seater-sofas',
  'l-shaped-sofas',
  'u-shaped-sofas',
  'sectional-sofas',
  'recliner-sofas',
  'sofa-beds',
  'premium-luxury-sofas',
  'custom-made-sofas',
] as const;

export const DEFAULT_FABRIC_OPTIONS = [
  'Performance Textured Linen',
  'Italian Matte Velvet',
  'Bouclé Weave',
  'Spill-Guard Suede',
  'Breathable Leatherette',
  'Cotton-Linen Blend',
];

export const DEFAULT_LEG_FINISHES = [
  'Seasoned Teak Walnut',
  'Natural Oak',
  'Matte Charcoal Steel',
  'Brushed Antique Brass',
];

export const DEFAULT_CUSHION_FIRMNESS = [
  'Medium-Firm (40D HR Foam)',
  'Plush Comfort (HR + Feather Blend)',
  'Firm Orthopaedic Support',
];
