-- SHIFA STORES - Complete 12-Table Supabase PostgreSQL Schema & Row Level Security
-- Run in your Supabase SQL Editor. Idempotent for fresh setup or incremental upgrades.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. ADMIN PROFILES (No public self-registration)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'Showroom Administrator',
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin', 'manager')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- HELPER FUNCTION FOR ADMIN AUTHORIZATION
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------------
-- 2. CATEGORIES (Supports subcategories & category images)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  section TEXT NOT NULL CHECK (section IN ('sofa', 'furniture', 'electronics')),
  image_url TEXT,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS image_url TEXT;

CREATE INDEX IF NOT EXISTS idx_categories_section_sort ON public.categories (section, sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON public.categories (parent_id);

-- ---------------------------------------------------------------------------
-- 3. PRODUCTS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_code TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  subcategory_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  section TEXT NOT NULL DEFAULT 'sofa' CHECK (section IN ('sofa', 'furniture', 'electronics')),
  brand TEXT NOT NULL DEFAULT 'SHIFA STORES',
  tags TEXT[] NOT NULL DEFAULT '{}',
  short_description TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  dimensions TEXT NOT NULL DEFAULT '',
  length_cm TEXT NOT NULL DEFAULT '',
  width_cm TEXT NOT NULL DEFAULT '',
  height_cm TEXT NOT NULL DEFAULT '',
  depth_cm TEXT NOT NULL DEFAULT '',
  weight_kg TEXT NOT NULL DEFAULT '',
  seating_capacity TEXT NOT NULL DEFAULT '',
  frame_material TEXT NOT NULL DEFAULT '',
  upholstery_material TEXT NOT NULL DEFAULT '',
  foam_type TEXT NOT NULL DEFAULT '',
  fabric_type TEXT NOT NULL DEFAULT '',
  finish TEXT NOT NULL DEFAULT '',
  warranty_info TEXT NOT NULL DEFAULT '',
  country_of_manufacture TEXT NOT NULL DEFAULT 'India',
  materials TEXT[] NOT NULL DEFAULT '{}',
  colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  customizations JSONB NOT NULL DEFAULT '{"fabrics":[],"seatingConfigs":[],"cushionFirmness":[],"legFinishes":[],"allowsCustomDimensions":true}'::jsonb,
  specifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  price NUMERIC(12, 2),
  original_price NUMERIC(12, 2),
  discount_percentage NUMERIC(5, 2),
  show_price BOOLEAN NOT NULL DEFAULT FALSE,
  availability TEXT NOT NULL DEFAULT 'available' CHECK (
    availability IN ('available', 'in_stock', 'out_of_stock', 'made_to_order', 'discontinued', 'temporarily_unavailable')
  ),
  visibility_status TEXT NOT NULL DEFAULT 'published' CHECK (
    visibility_status IN ('published', 'draft', 'archived')
  ),
  stock_count INTEGER NOT NULL DEFAULT 0 CHECK (stock_count >= 0),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Incremental upgrade columns if migrating from 6-table schema
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS subcategory_id UUID REFERENCES public.categories(id) ON DELETE SET NULL;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'SHIFA STORES';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS length_cm TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS width_cm TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS height_cm TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS depth_cm TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS weight_kg TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS frame_material TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS upholstery_material TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS foam_type TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS fabric_type TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS finish TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS warranty_info TEXT NOT NULL DEFAULT '';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS country_of_manufacture TEXT NOT NULL DEFAULT 'India';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS original_price NUMERIC(12, 2);
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS discount_percentage NUMERIC(5, 2);
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS visibility_status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_products_section_vis ON public.products (section, visibility_status, is_published);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products (slug);

-- ---------------------------------------------------------------------------
-- 4. PRODUCT IMAGES
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  angle_label TEXT NOT NULL DEFAULT 'Showroom View',
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS angle_label TEXT NOT NULL DEFAULT 'Showroom View';
CREATE INDEX IF NOT EXISTS idx_product_images_product_sort ON public.product_images (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- 5. CUSTOMIZATION GROUPS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customization_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 6. CUSTOMIZATION OPTIONS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customization_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.customization_groups(id) ON DELETE CASCADE,
  option_name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  hex_color TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cust_options_group ON public.customization_options (group_id, sort_order);

-- ---------------------------------------------------------------------------
-- 7. PRODUCT CUSTOMIZATIONS (Assign groups & options to individual products)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_customizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  group_id UUID NOT NULL REFERENCES public.customization_groups(id) ON DELETE CASCADE,
  option_ids UUID[] NOT NULL DEFAULT '{}',
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, group_id)
);

CREATE INDEX IF NOT EXISTS idx_product_cust_product ON public.product_customizations (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- 8. ENQUIRIES
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name_snapshot TEXT,
  product_code_snapshot TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  selected_color TEXT,
  selected_fabric TEXT,
  selected_config TEXT,
  selected_customizations JSONB NOT NULL DEFAULT '{}'::jsonb,
  message TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'contact_form' CHECK (source IN ('contact_form', 'whatsapp_click', 'custom_sofa_request')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'pending', 'contacted', 'quotation_shared', 'converted', 'closed', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS selected_customizations JSONB NOT NULL DEFAULT '{}'::jsonb;
CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON public.enquiries (status, created_at DESC);

-- ---------------------------------------------------------------------------
-- 9. ENQUIRY NOTES (Private internal admin notes)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiry_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_email TEXT NOT NULL DEFAULT 'Admin',
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiry_notes_enquiry ON public.enquiry_notes (enquiry_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- 10. HOMEPAGE SECTIONS (CMS editable Hero, About Us, Contact, Showroom Copy)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.homepage_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  cta_label TEXT NOT NULL DEFAULT '',
  cta_href TEXT NOT NULL DEFAULT '',
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 11. PROMOTIONAL BANNERS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.promotional_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  badge_text TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT 'Enquire on WhatsApp',
  cta_href TEXT NOT NULL DEFAULT '/sofas',
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 12. SHOWROOM SETTINGS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.showroom_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  showroom_name TEXT NOT NULL DEFAULT 'SHIFA STORES',
  tagline TEXT NOT NULL DEFAULT 'Bespoke Sofas & Crafted Living Spaces',
  logo_url TEXT,
  whatsapp_number TEXT NOT NULL DEFAULT '+91 7299898688',
  phone_number TEXT NOT NULL DEFAULT '+91 7299898688',
  email TEXT NOT NULL DEFAULT 'info.shifastores@gmail.com',
  address TEXT NOT NULL DEFAULT 'No. 4, Bus Stop, 438, Perumbakkam Main Rd, Jalladiampet, Puthu Nagar, Medavakkam, Tamil Nadu 600100',
  city_state_pin TEXT NOT NULL DEFAULT 'Medavakkam, Chennai, Tamil Nadu 600100',
  google_maps_url TEXT NOT NULL DEFAULT 'https://maps.app.goo.gl/32p6KsiXYNn5FxP38',
  business_hours JSONB NOT NULL DEFAULT '[{"days":"Monday – Sunday (All Days)","hours":"10:00 AM – 10:00 PM"}]'::jsonb,
  social_links JSONB NOT NULL DEFAULT '{"instagram":"https://www.instagram.com/shifastores?cnvx=MWJ5aDkwaXFoOGc4bw==","facebook":"","youtube":""}'::jsonb,
  currency TEXT NOT NULL DEFAULT 'INR',
  currency_symbol TEXT NOT NULL DEFAULT '₹',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- UPDATED_AT TRIGGERS
-- ---------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_cust_groups_updated_at ON public.customization_groups;
CREATE TRIGGER trg_cust_groups_updated_at BEFORE UPDATE ON public.customization_groups FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_cust_options_updated_at ON public.customization_options;
CREATE TRIGGER trg_cust_options_updated_at BEFORE UPDATE ON public.customization_options FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at BEFORE UPDATE ON public.enquiries FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_homepage_sections_updated_at ON public.homepage_sections;
CREATE TRIGGER trg_homepage_sections_updated_at BEFORE UPDATE ON public.homepage_sections FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_banners_updated_at ON public.promotional_banners;
CREATE TRIGGER trg_banners_updated_at BEFORE UPDATE ON public.promotional_banners FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_showroom_settings_updated_at ON public.showroom_settings;
CREATE TRIGGER trg_showroom_settings_updated_at BEFORE UPDATE ON public.showroom_settings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ---------------------------------------------------------------------------
-- ROW LEVEL SECURITY (ALL 12 TABLES)
-- ---------------------------------------------------------------------------
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotional_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.showroom_settings ENABLE ROW LEVEL SECURITY;

-- Admin Profiles
DROP POLICY IF EXISTS "Admins can read own profile" ON public.admin_profiles;
CREATE POLICY "Admins can read own profile" ON public.admin_profiles FOR SELECT USING (auth.uid() = id);

-- Categories
DROP POLICY IF EXISTS "Public can read active categories" ON public.categories;
CREATE POLICY "Public can read active categories" ON public.categories FOR SELECT USING (is_active = TRUE);
DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Products
DROP POLICY IF EXISTS "Public can read published products" ON public.products;
CREATE POLICY "Public can read published products" ON public.products FOR SELECT USING (is_published = TRUE AND visibility_status = 'published');
DROP POLICY IF EXISTS "Admins can manage products" ON public.products;
CREATE POLICY "Admins can manage products" ON public.products FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Product Images
DROP POLICY IF EXISTS "Public can read published product images" ON public.product_images;
CREATE POLICY "Public can read published product images" ON public.product_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_images.product_id AND p.is_published = TRUE AND p.visibility_status = 'published')
);
DROP POLICY IF EXISTS "Admins can manage product images" ON public.product_images;
CREATE POLICY "Admins can manage product images" ON public.product_images FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Customization Groups & Options & Assignments
DROP POLICY IF EXISTS "Public can read active customization groups" ON public.customization_groups;
CREATE POLICY "Public can read active customization groups" ON public.customization_groups FOR SELECT USING (is_active = TRUE);
DROP POLICY IF EXISTS "Admins can manage customization groups" ON public.customization_groups;
CREATE POLICY "Admins can manage customization groups" ON public.customization_groups FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public can read active customization options" ON public.customization_options;
CREATE POLICY "Public can read active customization options" ON public.customization_options FOR SELECT USING (is_active = TRUE);
DROP POLICY IF EXISTS "Admins can manage customization options" ON public.customization_options;
CREATE POLICY "Admins can manage customization options" ON public.customization_options FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public can read product customizations" ON public.product_customizations;
CREATE POLICY "Public can read product customizations" ON public.product_customizations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_customizations.product_id AND p.is_published = TRUE AND p.visibility_status = 'published')
);
DROP POLICY IF EXISTS "Admins can manage product customizations" ON public.product_customizations;
CREATE POLICY "Admins can manage product customizations" ON public.product_customizations FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Enquiries & Notes (Private to Admin for reading/updating/deleting)
DROP POLICY IF EXISTS "Public can insert enquiries" ON public.enquiries;
CREATE POLICY "Public can insert enquiries" ON public.enquiries FOR INSERT WITH CHECK (char_length(trim(customer_name)) >= 2 AND char_length(trim(customer_phone)) >= 6);
DROP POLICY IF EXISTS "Admins can manage enquiries" ON public.enquiries;
CREATE POLICY "Admins can manage enquiries" ON public.enquiries FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins can manage enquiry notes" ON public.enquiry_notes;
CREATE POLICY "Admins can manage enquiry notes" ON public.enquiry_notes FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Homepage Sections & Banners & Settings
DROP POLICY IF EXISTS "Public can read visible homepage sections" ON public.homepage_sections;
CREATE POLICY "Public can read visible homepage sections" ON public.homepage_sections FOR SELECT USING (is_visible = TRUE);
DROP POLICY IF EXISTS "Admins can manage homepage sections" ON public.homepage_sections;
CREATE POLICY "Admins can manage homepage sections" ON public.homepage_sections FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public can read active promotional banners" ON public.promotional_banners;
CREATE POLICY "Public can read active promotional banners" ON public.promotional_banners FOR SELECT USING (is_active = TRUE);
DROP POLICY IF EXISTS "Admins can manage promotional banners" ON public.promotional_banners;
CREATE POLICY "Admins can manage promotional banners" ON public.promotional_banners FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public can read showroom settings" ON public.showroom_settings;
CREATE POLICY "Public can read showroom settings" ON public.showroom_settings FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admins can manage showroom settings" ON public.showroom_settings;
CREATE POLICY "Admins can manage showroom settings" ON public.showroom_settings FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- ---------------------------------------------------------------------------
-- SCHEMA & TABLE GRANTS (Required alongside RLS for anon & authenticated roles)
-- ---------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.categories, public.products, public.product_images,
  public.customization_groups, public.customization_options, public.product_customizations,
  public.homepage_sections, public.promotional_banners, public.showroom_settings TO anon;

GRANT INSERT ON public.enquiries TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories, public.products, public.product_images,
  public.customization_groups, public.customization_options, public.product_customizations,
  public.enquiries, public.enquiry_notes, public.homepage_sections, public.promotional_banners,
  public.showroom_settings TO authenticated;

GRANT SELECT ON public.admin_profiles TO authenticated;

-- ---------------------------------------------------------------------------
-- STORAGE BUCKET
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'product-images' AND public.is_active_admin());
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images" ON storage.objects FOR UPDATE USING (bucket_id = 'product-images' AND public.is_active_admin());
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images" ON storage.objects FOR DELETE USING (bucket_id = 'product-images' AND public.is_active_admin());

-- ---------------------------------------------------------------------------
-- SEED INITIAL DATA (Sofa Categories, Default Customization Groups, CMS Copy, Settings)
-- ---------------------------------------------------------------------------
INSERT INTO public.showroom_settings (
  showroom_name, tagline, whatsapp_number, phone_number, email, address, city_state_pin, google_maps_url
)
SELECT
  'SHIFA STORES',
  'Bespoke Sofas & Crafted Living Spaces',
  '+91 7299898688',
  '+91 7299898688',
  'info.shifastores@gmail.com',
  'No. 4, Bus Stop, 438, Perumbakkam Main Rd, Jalladiampet, Puthu Nagar, Medavakkam, Tamil Nadu 600100',
  'Medavakkam, Chennai, Tamil Nadu 600100',
  'https://maps.app.goo.gl/32p6KsiXYNn5FxP38'
WHERE NOT EXISTS (SELECT 1 FROM public.showroom_settings);

INSERT INTO public.categories (name, slug, section, description, sort_order) VALUES
  ('1-Seater Sofas', '1-seater-sofas', 'sofa', 'Accent armchairs and single-seater lounge sofas tailored for reading corners.', 1),
  ('2-Seater Sofas', '2-seater-sofas', 'sofa', 'Compact loveseats and two-seater silhouettes proportioned for contemporary suites.', 2),
  ('3-Seater Sofas', '3-seater-sofas', 'sofa', 'Signature three-seater centrepiece sofas with seasoned hardwood frames.', 3),
  ('L-Shaped Sofas', 'l-shaped-sofas', 'sofa', 'Architectural corner and chaise sofas engineered to maximize living room seating.', 4),
  ('U-Shaped Sofas', 'u-shaped-sofas', 'sofa', 'Expansive U-shaped family sectionals built for spacious halls.', 5),
  ('Sectional Sofas', 'sectional-sofas', 'sofa', 'Modular sectional layouts adaptable to left-hand, right-hand, or island rooms.', 6),
  ('Recliner Sofas', 'recliner-sofas', 'sofa', 'Manual and motorized cinema-grade recliner sofas with plush lumbar support.', 7),
  ('Sofa Beds', 'sofa-beds', 'sofa', 'Dual-purpose sleeper sofas combining upright daytime seating with guest sleeping comfort.', 8),
  ('Premium Luxury Sofas', 'premium-luxury-sofas', 'sofa', 'Flagship showroom editions upholstered in bouclé, matte velvet, and fine linen.', 9),
  ('Custom-Made Sofas', 'custom-made-sofas', 'sofa', 'Made-to-measure sofas customized to exact room dimensions and fabric palettes.', 10),
  ('Beds', 'beds', 'furniture', 'Solid timber and upholstered beds available at our Medavakkam showroom.', 11),
  ('Dining Tables', 'dining-tables', 'furniture', 'Crafted dining tables and seating sets.', 12),
  ('Wardrobes', 'wardrobes', 'furniture', 'Spacious bedroom wardrobes.', 13),
  ('TV Units', 'tv-units', 'furniture', 'Modern media consoles and wall units.', 14),
  ('Coffee Tables', 'coffee-tables', 'furniture', 'Living room centre and coffee tables.', 15),
  ('Mattresses', 'mattresses', 'furniture', 'Orthopaedic and memory foam mattresses.', 16),
  ('Office Furniture', 'office-furniture', 'furniture', 'Executive desks and ergonomic chairs.', 17),
  ('Other Furniture', 'other-furniture', 'furniture', 'Showroom accent tables, consoles, and seating.', 18),
  ('Televisions', 'televisions', 'electronics', 'Smart LED and OLED televisions.', 19),
  ('Refrigerators', 'refrigerators', 'electronics', 'Single-door, double-door, and side-by-side refrigerators.', 20),
  ('Washing Machines', 'washing-machines', 'electronics', 'Front-load and top-load washing machines.', 21),
  ('Air Conditioners', 'air-conditioners', 'electronics', 'Split and inverter air conditioners.', 22),
  ('Other Electronics', 'other-electronics', 'electronics', 'Showroom home electronics and appliances.', 23)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.homepage_sections (section_key, title, subtitle, body, image_url, cta_label, cta_href, sort_order) VALUES
  ('hero', 'Bespoke Sofas Tailored to Your Living Space.', 'SHIFA STORES · Medavakkam, Chennai', 'Explore ready-stock and custom-made 1-seater, 2-seater, 3-seater, L-shaped, U-shaped, recliner, and sleeper sofas. Select your fabric and colour preference—then enquire directly with our showroom for pricing.', '/images/sofas/hero-living-room.jpg', 'Explore Collection', '/sofas', 1),
  ('about_intro', 'A Neighbourhood Showroom Built Around Honest Craft & Comfort.', 'About SHIFA STORES', 'Located at No. 4, Bus Stop, 438, Perumbakkam Main Rd in Medavakkam, Chennai, SHIFA STORES helps homeowners discover and tailor sofas that fit real Indian living rooms.', '/images/sofas/showroom-interior.jpg', 'Browse Sofa Collection', '/sofas', 2),
  ('contact_intro', 'Visit SHIFA STORES or Request a Quote', 'Showroom Concierge', 'Speak directly with our Medavakkam showroom team for live sofa pricing, ready-stock colour availability, or custom dimension orders.', NULL, 'WhatsApp Now', '/contact', 3)
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO public.promotional_banners (title, subtitle, badge_text, cta_label, cta_href, image_url, is_active, sort_order)
SELECT
  'Custom-Made Sofas Tailored to Your Room Dimensions',
  'Visit our Medavakkam showroom to browse 80+ upholstery swatches, pick left or right chaise layouts, and get a direct showroom quote.',
  'Medavakkam Atelier',
  'Explore Custom Program',
  '/sofas?category=custom-made-sofas',
  '/images/sofas/showroom-interior.jpg',
  TRUE,
  1
WHERE NOT EXISTS (SELECT 1 FROM public.promotional_banners);

INSERT INTO public.customization_groups (name, slug, description, sort_order) VALUES
  ('Fabric & Upholstery', 'fabric-upholstery', 'Choose upholstery weave and surface texture.', 1),
  ('Sofa Configuration', 'sofa-configuration', 'Select seating capacity or chaise orientation.', 2),
  ('Cushion Comfort', 'cushion-comfort', 'Select foam density and seating softness.', 3),
  ('Leg & Base Finish', 'leg-base-finish', 'Choose timber plinth or metallic leg finish.', 4)
ON CONFLICT (slug) DO NOTHING;
