import { z } from 'zod';

const availabilityEnum = z.enum([
  'available',
  'in_stock',
  'out_of_stock',
  'made_to_order',
  'discontinued',
  'temporarily_unavailable',
]);

export const colorPreferenceSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, 'Colour name is required').max(60),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex colour code'),
  availability: availabilityEnum,
  stockCount: z.coerce.number().int().min(0).max(9999),
});

export const productSpecificationSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(200),
});

export const sofaCustomizationsSchema = z.object({
  fabrics: z.array(z.string().trim().min(1)).default([]),
  seatingConfigs: z.array(z.string().trim().min(1)).default([]),
  cushionFirmness: z.array(z.string().trim().min(1)).default([]),
  legFinishes: z.array(z.string().trim().min(1)).default([]),
  allowsCustomDimensions: z.boolean().default(true),
});

export const productInputSchema = z.object({
  productCode: z.string().trim().min(2, 'Product ID/SKU is required').max(40),
  slug: z.string().trim().min(2).max(140),
  name: z.string().trim().min(2, 'Product name is required').max(140),
  categoryId: z.string().min(1, 'Category is required'),
  subcategoryId: z.string().nullable().optional(),
  section: z.enum(['sofa', 'furniture', 'electronics']).default('sofa'),
  brand: z.string().trim().max(80).default('SHIFA STORES'),
  tags: z.array(z.string().trim().min(1)).default([]),
  shortDescription: z.string().trim().max(260).default(''),
  description: z.string().trim().min(5, 'Description is required').max(5000),
  dimensions: z.string().trim().min(2, 'Dimensions are required').max(200),
  lengthCm: z.string().trim().max(40).default(''),
  widthCm: z.string().trim().max(40).default(''),
  heightCm: z.string().trim().max(40).default(''),
  depthCm: z.string().trim().max(40).default(''),
  weightKg: z.string().trim().max(40).default(''),
  seatingCapacity: z.string().trim().max(80).default(''),
  frameMaterial: z.string().trim().max(120).default(''),
  upholsteryMaterial: z.string().trim().max(120).default(''),
  foamType: z.string().trim().max(120).default(''),
  fabricType: z.string().trim().max(120).default(''),
  finish: z.string().trim().max(120).default(''),
  warrantyInfo: z.string().trim().max(160).default(''),
  countryOfManufacture: z.string().trim().max(80).default('India'),
  materials: z.array(z.string().trim().min(1)).default([]),
  colors: z.array(colorPreferenceSchema).min(1, 'Add at least one colour preference'),
  customizations: sofaCustomizationsSchema,
  assignedGroups: z
    .array(
      z.object({
        groupId: z.string().uuid(),
        optionIds: z.array(z.string().uuid()).default([]),
        isRequired: z.boolean().default(false),
        sortOrder: z.number().int().default(0),
      })
    )
    .default([]),
  specifications: z.array(productSpecificationSchema).default([]),
  price: z.number().nonnegative().nullable().default(null),
  originalPrice: z.number().nonnegative().nullable().default(null),
  discountPercentage: z.number().min(0).max(95).nullable().default(null),
  showPrice: z.boolean().default(false),
  availability: availabilityEnum,
  visibilityStatus: z.enum(['published', 'draft', 'archived']).default('published'),
  stockCount: z.coerce.number().int().min(0).max(9999),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  images: z
    .array(
      z.object({
        id: z.string().optional(),
        imageUrl: z.string().trim().min(1),
        altText: z.string().trim().default(''),
        angleLabel: z.string().trim().max(60).default('Showroom View'),
        isPrimary: z.boolean().default(false),
        sortOrder: z.number().int().default(0),
      })
    )
    .default([]),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z.string().trim().min(2).max(100),
  parentId: z.string().nullable().default(null),
  section: z.enum(['sofa', 'furniture', 'electronics']).default('sofa'),
  imageUrl: z.string().trim().nullable().optional(),
  description: z.string().trim().max(500).default(''),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const customizationGroupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(300).default(''),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const customizationOptionSchema = z.object({
  groupId: z.string().uuid(),
  optionName: z.string().trim().min(1).max(80),
  description: z.string().trim().max(240).default(''),
  hexColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .nullable()
    .or(z.literal(''))
    .optional(),
  imageUrl: z.string().trim().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const enquiryInputSchema = z.object({
  productId: z.string().nullable().optional(),
  productNameSnapshot: z.string().trim().max(160).nullable().optional(),
  productCodeSnapshot: z.string().trim().max(60).nullable().optional(),
  customerName: z.string().trim().min(2, 'Please enter your name').max(100),
  customerPhone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone / WhatsApp number')
    .max(25),
  customerEmail: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .nullable()
    .or(z.literal(''))
    .optional(),
  selectedColor: z.string().trim().max(80).nullable().optional(),
  selectedFabric: z.string().trim().max(120).nullable().optional(),
  selectedConfig: z.string().trim().max(120).nullable().optional(),
  selectedCustomizations: z.record(z.string(), z.string()).optional(),
  message: z.string().trim().min(3, 'Please enter your enquiry details').max(2000),
  source: z
    .enum(['contact_form', 'whatsapp_click', 'custom_sofa_request'])
    .default('contact_form'),
});

export const homepageSectionSchema = z.object({
  sectionKey: z.string().trim().min(2).max(60),
  title: z.string().trim().max(200),
  subtitle: z.string().trim().max(200).default(''),
  body: z.string().trim().max(3000).default(''),
  imageUrl: z.string().trim().nullable().optional(),
  ctaLabel: z.string().trim().max(80).default(''),
  ctaHref: z.string().trim().max(240).default(''),
  isVisible: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const promotionalBannerSchema = z.object({
  title: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(400).default(''),
  badgeText: z.string().trim().max(60).default(''),
  ctaLabel: z.string().trim().max(60).default('Explore'),
  ctaHref: z.string().trim().max(240).default('/sofas'),
  imageUrl: z.string().trim().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const showroomSettingsSchema = z.object({
  showroomName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().max(180).default(''),
  logoUrl: z.string().trim().nullable().optional(),
  whatsappNumber: z.string().trim().min(7).max(25),
  phoneNumber: z.string().trim().min(7).max(25),
  email: z.string().trim().email(),
  address: z.string().trim().min(5).max(400),
  cityStatePin: z.string().trim().max(160).default(''),
  googleMapsUrl: z.string().trim().url('Must be a valid Google Maps URL'),
  businessHours: z
    .array(
      z.object({
        days: z.string().trim().min(1).max(80),
        hours: z.string().trim().min(1).max(80),
      })
    )
    .min(1),
  socialLinks: z.object({
    instagram: z.string().trim().default(''),
    facebook: z.string().trim().default(''),
    youtube: z.string().trim().default(''),
  }),
  currency: z.string().trim().min(2).max(10).default('INR'),
  currencySymbol: z.string().trim().min(1).max(5).default('₹'),
});
