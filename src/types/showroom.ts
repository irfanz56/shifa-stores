export type CategorySection = 'sofa' | 'furniture' | 'electronics';

export type AvailabilityStatus =
  | 'available'
  | 'in_stock'
  | 'out_of_stock'
  | 'made_to_order'
  | 'discontinued'
  | 'temporarily_unavailable';

export type VisibilityStatus = 'published' | 'draft' | 'archived';

export type EnquiryStatus =
  | 'new'
  | 'pending'
  | 'contacted'
  | 'quotation_shared'
  | 'converted'
  | 'closed'
  | 'completed';

export type EnquirySource = 'contact_form' | 'whatsapp_click' | 'custom_sofa_request';

export interface ColorPreference {
  id: string;
  name: string;
  hex: string;
  availability: AvailabilityStatus;
  stockCount: number;
}

export interface CustomizationOption {
  id: string;
  groupId: string;
  optionName: string;
  description: string;
  hexColor: string | null;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface CustomizationGroup {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
  options: CustomizationOption[];
}

export interface AssignedProductCustomization {
  id: string;
  productId: string;
  groupId: string;
  groupName: string;
  optionIds: string[];
  isRequired: boolean;
  sortOrder: number;
}

export interface SofaCustomizationOptions {
  fabrics: string[];
  seatingConfigs: string[];
  cushionFirmness: string[];
  legFinishes: string[];
  allowsCustomDimensions: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  altText: string;
  angleLabel?: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  section: CategorySection;
  imageUrl: string | null;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  productCode: string;
  slug: string;
  name: string;
  categoryId: string;
  subcategoryId?: string | null;
  categoryName?: string;
  categorySlug?: string;
  subcategoryName?: string;
  brand?: string;
  tags: string[];
  section: CategorySection;
  shortDescription: string;
  description: string;
  dimensions: string;
  lengthCm?: string;
  widthCm?: string;
  heightCm?: string;
  depthCm?: string;
  weightKg?: string;
  seatingCapacity: string;
  frameMaterial?: string;
  upholsteryMaterial?: string;
  foamType?: string;
  fabricType?: string;
  finish?: string;
  warrantyInfo?: string;
  countryOfManufacture?: string;
  materials: string[];
  colors: ColorPreference[];
  customizations: SofaCustomizationOptions;
  assignedCustomizationGroups?: CustomizationGroup[];
  specifications: ProductSpecification[];
  price: number | null;
  originalPrice?: number | null;
  discountPercentage?: number | null;
  showPrice: boolean;
  availability: AvailabilityStatus;
  visibilityStatus: VisibilityStatus;
  stockCount: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isPublished: boolean;
  isDemo: boolean;
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryNote {
  id: string;
  enquiryId: string;
  authorEmail: string;
  note: string;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  productId: string | null;
  productNameSnapshot: string | null;
  productCodeSnapshot: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  selectedColor: string | null;
  selectedFabric: string | null;
  selectedConfig: string | null;
  selectedCustomizations?: Record<string, string>;
  message: string;
  source: EnquirySource;
  status: EnquiryStatus;
  notes?: EnquiryNote[];
  createdAt: string;
  updatedAt: string;
}

export interface HomepageSectionContent {
  id: string;
  sectionKey: string;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string | null;
  ctaLabel: string;
  ctaHref: string;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface PromotionalBanner {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface BusinessHoursRow {
  days: string;
  hours: string;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  youtube: string;
}

export interface ShowroomSettings {
  id: string;
  showroomName: string;
  tagline: string;
  logoUrl: string | null;
  whatsappNumber: string;
  phoneNumber: string;
  email: string;
  address: string;
  cityStatePin: string;
  googleMapsUrl: string;
  businessHours: BusinessHoursRow[];
  socialLinks: SocialLinks;
  currency: string;
  currencySymbol: string;
  updatedAt?: string;
}

export interface SofaFilterState {
  search: string;
  categorySlug: string;
  subcategorySlug: string;
  seatingCapacity: string;
  material: string;
  upholstery: string;
  brand: string;
  color: string;
  availability: string;
  priceRange: string;
  sortBy: 'featured' | 'newest' | 'best_selling' | 'price_asc' | 'price_desc';
}
