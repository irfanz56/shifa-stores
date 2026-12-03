import { DEFAULT_SHOWROOM_SETTINGS } from '@/config/showroom';
import {
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_PROMOTIONAL_BANNERS,
  DEMO_CUSTOMIZATION_GROUPS,
  DEMO_SOFA_CATEGORIES,
  DEMO_SOFA_PRODUCTS,
} from '@/data/demo-catalog';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type {
  AvailabilityStatus,
  Category,
  CategorySection,
  ColorPreference,
  CustomizationGroup,
  CustomizationOption,
  Enquiry,
  EnquiryNote,
  HomepageSectionContent,
  Product,
  ProductImage,
  ProductSpecification,
  PromotionalBanner,
  ShowroomSettings,
  SofaCustomizationOptions,
  VisibilityStatus,
} from '@/types/showroom';

type RawCategoryRow = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  section: CategorySection;
  image_url?: string | null;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

type RawImageRow = {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string;
  angle_label?: string | null;
  is_primary: boolean;
  sort_order: number;
};

type RawProductRow = {
  id: string;
  product_code: string;
  slug: string;
  name: string;
  category_id: string;
  subcategory_id?: string | null;
  section: CategorySection;
  brand?: string | null;
  tags?: string[] | null;
  short_description: string;
  description: string;
  dimensions: string;
  length_cm?: string | null;
  width_cm?: string | null;
  height_cm?: string | null;
  depth_cm?: string | null;
  weight_kg?: string | null;
  seating_capacity: string;
  frame_material?: string | null;
  upholstery_material?: string | null;
  foam_type?: string | null;
  fabric_type?: string | null;
  finish?: string | null;
  warranty_info?: string | null;
  country_of_manufacture?: string | null;
  materials: string[] | null;
  colors: ColorPreference[] | null;
  customizations: SofaCustomizationOptions | null;
  specifications: ProductSpecification[] | null;
  price: number | null;
  original_price?: number | null;
  discount_percentage?: number | null;
  show_price: boolean;
  availability: AvailabilityStatus;
  visibility_status?: VisibilityStatus | null;
  stock_count: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller?: boolean;
  is_published: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  categories?: { name: string; slug: string } | null;
  product_images?: RawImageRow[] | null;
};

type RawSettingsRow = {
  id: string;
  showroom_name: string;
  tagline: string;
  logo_url: string | null;
  whatsapp_number: string;
  phone_number: string;
  email: string;
  address: string;
  city_state_pin: string;
  google_maps_url: string;
  business_hours: Array<{ days: string; hours: string }> | null;
  social_links: { instagram: string; facebook: string; youtube: string } | null;
  currency: string;
  currency_symbol: string;
  updated_at?: string;
};

function mapCategory(row: RawCategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    parentId: row.parent_id,
    section: row.section,
    imageUrl: row.image_url ?? null,
    description: row.description,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapProduct(
  row: RawProductRow,
  assignedGroups?: CustomizationGroup[]
): Product {
  const images: ProductImage[] = (row.product_images ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      productId: img.product_id,
      imageUrl: img.image_url,
      altText: img.alt_text || row.name,
      angleLabel: img.angle_label || 'Showroom View',
      isPrimary: img.is_primary,
      sortOrder: img.sort_order,
    }));

  return {
    id: row.id,
    productCode: row.product_code,
    slug: row.slug,
    name: row.name,
    categoryId: row.category_id,
    subcategoryId: row.subcategory_id ?? null,
    categoryName: row.categories?.name,
    categorySlug: row.categories?.slug,
    brand: row.brand || 'SHIFA STORES',
    tags: row.tags ?? [],
    section: row.section,
    shortDescription: row.short_description,
    description: row.description,
    dimensions: row.dimensions,
    lengthCm: row.length_cm || '',
    widthCm: row.width_cm || '',
    heightCm: row.height_cm || '',
    depthCm: row.depth_cm || '',
    weightKg: row.weight_kg || '',
    seatingCapacity: row.seating_capacity,
    frameMaterial: row.frame_material || '',
    upholsteryMaterial: row.upholstery_material || '',
    foamType: row.foam_type || '',
    fabricType: row.fabric_type || '',
    finish: row.finish || '',
    warrantyInfo: row.warranty_info || '',
    countryOfManufacture: row.country_of_manufacture || 'India',
    materials: row.materials ?? [],
    colors: row.colors ?? [],
    customizations: row.customizations ?? {
      fabrics: [],
      seatingConfigs: [],
      cushionFirmness: [],
      legFinishes: [],
      allowsCustomDimensions: true,
    },
    assignedCustomizationGroups: assignedGroups,
    specifications: row.specifications ?? [],
    price: row.price !== null ? Number(row.price) : null,
    originalPrice:
      row.original_price !== null && row.original_price !== undefined
        ? Number(row.original_price)
        : null,
    discountPercentage:
      row.discount_percentage !== null && row.discount_percentage !== undefined
        ? Number(row.discount_percentage)
        : null,
    showPrice: row.show_price,
    availability: row.availability,
    visibilityStatus: row.visibility_status ?? (row.is_published ? 'published' : 'draft'),
    stockCount: row.stock_count,
    isFeatured: row.is_featured,
    isNewArrival: row.is_new_arrival,
    isBestSeller: Boolean(row.is_best_seller),
    isPublished: row.is_published,
    isDemo: row.is_demo,
    images,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSettings(row: RawSettingsRow): ShowroomSettings {
  return {
    id: row.id,
    showroomName: row.showroom_name,
    tagline: row.tagline,
    logoUrl: row.logo_url,
    whatsappNumber: row.whatsapp_number,
    phoneNumber: row.phone_number,
    email: row.email,
    address: row.address,
    cityStatePin: row.city_state_pin,
    googleMapsUrl: row.google_maps_url,
    businessHours: row.business_hours?.length
      ? row.business_hours
      : DEFAULT_SHOWROOM_SETTINGS.businessHours,
    socialLinks: row.social_links ?? DEFAULT_SHOWROOM_SETTINGS.socialLinks,
    currency: row.currency || 'INR',
    currencySymbol: row.currency_symbol || '₹',
    updatedAt: row.updated_at,
  };
}

export async function getShowroomSettings(): Promise<ShowroomSettings> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEFAULT_SHOWROOM_SETTINGS;

  const { data, error } = await supabase
    .from('showroom_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error || !data) return DEFAULT_SHOWROOM_SETTINGS;
  return mapSettings(data as RawSettingsRow);
}

export async function getHomepageContent(): Promise<{
  sections: HomepageSectionContent[];
  banners: PromotionalBanner[];
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      sections: DEFAULT_HOMEPAGE_SECTIONS,
      banners: DEFAULT_PROMOTIONAL_BANNERS,
    };
  }

  const [secRes, banRes] = await Promise.all([
    supabase
      .from('homepage_sections')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('promotional_banners')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
  ]);

  const sections: HomepageSectionContent[] =
    secRes.data && secRes.data.length > 0
      ? secRes.data.map((r) => ({
          id: r.id,
          sectionKey: r.section_key,
          title: r.title,
          subtitle: r.subtitle,
          body: r.body,
          imageUrl: r.image_url,
          ctaLabel: r.cta_label,
          ctaHref: r.cta_href,
          isVisible: r.is_visible,
          sortOrder: r.sort_order,
          updatedAt: r.updated_at,
        }))
      : DEFAULT_HOMEPAGE_SECTIONS;

  const banners: PromotionalBanner[] =
    banRes.data && banRes.data.length > 0
      ? banRes.data.map((b) => ({
          id: b.id,
          title: b.title,
          subtitle: b.subtitle,
          badgeText: b.badge_text,
          ctaLabel: b.cta_label,
          ctaHref: b.cta_href,
          imageUrl: b.image_url,
          isActive: b.is_active,
          sortOrder: b.sort_order,
          updatedAt: b.updated_at,
        }))
      : DEFAULT_PROMOTIONAL_BANNERS;

  return { sections, banners };
}

export async function getCategories(section?: CategorySection): Promise<Category[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return section
      ? DEMO_SOFA_CATEGORIES.filter((c) => c.section === section)
      : DEMO_SOFA_CATEGORIES;
  }

  let query = supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (section) {
    query = query.eq('section', section);
  }

  const { data, error } = await query;
  if (error || !data) {
    return section
      ? DEMO_SOFA_CATEGORIES.filter((c) => c.section === section)
      : DEMO_SOFA_CATEGORIES;
  }

  return (data as RawCategoryRow[]).map(mapCategory);
}

export async function getPublishedProducts(section?: CategorySection): Promise<{
  products: Product[];
  isUsingDemoData: boolean;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    const items = section
      ? DEMO_SOFA_PRODUCTS.filter((p) => p.section === section && p.isPublished)
      : DEMO_SOFA_PRODUCTS.filter((p) => p.isPublished);
    return { products: items, isUsingDemoData: true };
  }

  let query = supabase
    .from('products')
    .select('*, categories!products_category_id_fkey(name, slug), product_images(*)')
    .eq('is_published', true)
    .eq('visibility_status', 'published')
    .order('created_at', { ascending: false });

  if (section) {
    query = query.eq('section', section);
  }

  const { data, error } = await query;
  if (error || !data) {
    const items = section
      ? DEMO_SOFA_PRODUCTS.filter((p) => p.section === section && p.isPublished)
      : DEMO_SOFA_PRODUCTS.filter((p) => p.isPublished);
    return { products: items, isUsingDemoData: true };
  }

  const mapped = (data as RawProductRow[]).map((r) => mapProduct(r));
  if (mapped.length === 0 && (!section || section === 'sofa')) {
    return { products: DEMO_SOFA_PRODUCTS, isUsingDemoData: true };
  }

  return { products: mapped, isUsingDemoData: false };
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  relatedProducts: Product[];
  isUsingDemoData: boolean;
}> {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    const found = DEMO_SOFA_PRODUCTS.find((p) => p.slug === slug) ?? null;
    const related = found
      ? DEMO_SOFA_PRODUCTS.filter(
          (p) => p.id !== found.id && p.section === found.section
        ).slice(0, 3)
      : [];
    return { product: found, relatedProducts: related, isUsingDemoData: true };
  }

  const { data, error } = await supabase
    .from('products')
    .select('*, categories!products_category_id_fkey(name, slug), product_images(*)')
    .eq('slug', slug)
    .eq('is_published', true)
    .eq('visibility_status', 'published')
    .maybeSingle();

  if (error || !data) {
    const demoFallback = DEMO_SOFA_PRODUCTS.find((p) => p.slug === slug) ?? null;
    if (demoFallback) {
      return {
        product: demoFallback,
        relatedProducts: DEMO_SOFA_PRODUCTS.filter((p) => p.id !== demoFallback.id).slice(0, 3),
        isUsingDemoData: true,
      };
    }
    return { product: null, relatedProducts: [], isUsingDemoData: false };
  }

  // Fetch assigned customization groups & options for this specific product
  const { data: assignedRaw } = await supabase
    .from('product_customizations')
    .select(
      'group_id, option_ids, sort_order, customization_groups(id, name, slug, description, is_active, sort_order, customization_options(*))'
    )
    .eq('product_id', data.id)
    .order('sort_order', { ascending: true });

  const assignedGroups: CustomizationGroup[] = [];
  if (assignedRaw) {
    for (const row of assignedRaw) {
      const grp = (
        row as unknown as {
          option_ids: string[];
          customization_groups: {
            id: string;
            name: string;
            slug: string;
            description: string;
            is_active: boolean;
            sort_order: number;
            customization_options: Array<{
              id: string;
              group_id: string;
              option_name: string;
              description: string;
              hex_color: string | null;
              image_url: string | null;
              is_active: boolean;
              sort_order: number;
            }>;
          } | null;
        }
      ).customization_groups;

      if (grp && grp.is_active) {
        const allowedIds = (row as { option_ids?: string[] }).option_ids ?? [];
        const options: CustomizationOption[] = (grp.customization_options ?? [])
          .filter(
            (opt) =>
              opt.is_active && (allowedIds.length === 0 || allowedIds.includes(opt.id))
          )
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((opt) => ({
            id: opt.id,
            groupId: opt.group_id,
            optionName: opt.option_name,
            description: opt.description,
            hexColor: opt.hex_color,
            imageUrl: opt.image_url,
            isActive: opt.is_active,
            sortOrder: opt.sort_order,
          }));

        if (options.length > 0) {
          assignedGroups.push({
            id: grp.id,
            name: grp.name,
            slug: grp.slug,
            description: grp.description,
            isActive: grp.is_active,
            sortOrder: grp.sort_order,
            options,
          });
        }
      }
    }
  }

  const product = mapProduct(data as RawProductRow, assignedGroups);
  const { data: relatedRaw } = await supabase
    .from('products')
    .select('*, categories!products_category_id_fkey(name, slug), product_images(*)')
    .eq('is_published', true)
    .eq('visibility_status', 'published')
    .eq('section', product.section)
    .neq('id', product.id)
    .limit(3);

  const relatedProducts =
    (relatedRaw as RawProductRow[] | null)?.map((r) => mapProduct(r)) ?? [];

  return { product, relatedProducts, isUsingDemoData: false };
}

export async function getAdminOverviewData(): Promise<{
  isConfigured: boolean;
  isAuthorized: boolean;
  userEmail: string | null;
  products: Product[];
  categories: Category[];
  customizationGroups: CustomizationGroup[];
  enquiries: Enquiry[];
  homepageSections: HomepageSectionContent[];
  promotionalBanners: PromotionalBanner[];
  settings: ShowroomSettings;
}> {
  const supabase = await createServerSupabaseClient();
  const settings = await getShowroomSettings();

  if (!supabase) {
    return {
      isConfigured: false,
      isAuthorized: false,
      userEmail: null,
      products: DEMO_SOFA_PRODUCTS,
      categories: DEMO_SOFA_CATEGORIES,
      customizationGroups: DEMO_CUSTOMIZATION_GROUPS,
      enquiries: [],
      homepageSections: DEFAULT_HOMEPAGE_SECTIONS,
      promotionalBanners: DEFAULT_PROMOTIONAL_BANNERS,
      settings,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isConfigured: true,
      isAuthorized: false,
      userEmail: null,
      products: [],
      categories: [],
      customizationGroups: [],
      enquiries: [],
      homepageSections: [],
      promotionalBanners: [],
      settings,
    };
  }

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('id, is_active')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (!profile) {
    return {
      isConfigured: true,
      isAuthorized: false,
      userEmail: user.email ?? null,
      products: [],
      categories: [],
      customizationGroups: [],
      enquiries: [],
      homepageSections: [],
      promotionalBanners: [],
      settings,
    };
  }

  const [
    productsRes,
    categoriesRes,
    groupsRes,
    enquiriesRes,
    notesRes,
    sectionsRes,
    bannersRes,
  ] = await Promise.all([
    supabase
      .from('products')
      .select('*, categories!products_category_id_fkey(name, slug), product_images(*)')
      .order('updated_at', { ascending: false }),
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('customization_groups')
      .select('*, customization_options(*)')
      .order('sort_order', { ascending: true }),
    supabase.from('enquiries').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('enquiry_notes').select('*').order('created_at', { ascending: false }),
    supabase.from('homepage_sections').select('*').order('sort_order', { ascending: true }),
    supabase.from('promotional_banners').select('*').order('sort_order', { ascending: true }),
  ]);

  const notesByEnquiry = new Map<string, EnquiryNote[]>();
  (notesRes.data ?? []).forEach((n) => {
    const list = notesByEnquiry.get(n.enquiry_id) ?? [];
    list.push({
      id: n.id,
      enquiryId: n.enquiry_id,
      authorEmail: n.author_email,
      note: n.note,
      createdAt: n.created_at,
    });
    notesByEnquiry.set(n.enquiry_id, list);
  });

  const enquiries: Enquiry[] = (enquiriesRes.data ?? []).map((row) => ({
    id: row.id,
    productId: row.product_id,
    productNameSnapshot: row.product_name_snapshot,
    productCodeSnapshot: row.product_code_snapshot,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    selectedColor: row.selected_color,
    selectedFabric: row.selected_fabric,
    selectedConfig: row.selected_config,
    selectedCustomizations: row.selected_customizations ?? {},
    message: row.message,
    source: row.source,
    status: row.status,
    notes: notesByEnquiry.get(row.id) ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const customizationGroups: CustomizationGroup[] = (groupsRes.data ?? []).map((g) => ({
    id: g.id,
    name: g.name,
    slug: g.slug,
    description: g.description,
    isActive: g.is_active,
    sortOrder: g.sort_order,
    options: ((g.customization_options ?? []) as Array<{
      id: string;
      group_id: string;
      option_name: string;
      description: string;
      hex_color: string | null;
      image_url: string | null;
      is_active: boolean;
      sort_order: number;
    }>)
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((o) => ({
        id: o.id,
        groupId: o.group_id,
        optionName: o.option_name,
        description: o.description,
        hexColor: o.hex_color,
        imageUrl: o.image_url,
        isActive: o.is_active,
        sortOrder: o.sort_order,
      })),
  }));

  const homepageSections: HomepageSectionContent[] = (sectionsRes.data ?? []).map((s) => ({
    id: s.id,
    sectionKey: s.section_key,
    title: s.title,
    subtitle: s.subtitle,
    body: s.body,
    imageUrl: s.image_url,
    ctaLabel: s.cta_label,
    ctaHref: s.cta_href,
    isVisible: s.is_visible,
    sortOrder: s.sort_order,
    updatedAt: s.updated_at,
  }));

  const promotionalBanners: PromotionalBanner[] = (bannersRes.data ?? []).map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    badgeText: b.badge_text,
    ctaLabel: b.cta_label,
    ctaHref: b.cta_href,
    imageUrl: b.image_url,
    isActive: b.is_active,
    sortOrder: b.sort_order,
    updatedAt: b.updated_at,
  }));

  return {
    isConfigured: true,
    isAuthorized: true,
    userEmail: user.email ?? null,
    products: ((productsRes.data ?? []) as RawProductRow[]).map((r) => mapProduct(r)),
    categories: ((categoriesRes.data ?? []) as RawCategoryRow[]).map(mapCategory),
    customizationGroups,
    enquiries,
    homepageSections,
    promotionalBanners,
    settings,
  };
}
