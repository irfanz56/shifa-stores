# SHIFA STORES — Digital Sofa & Living Showroom

Production Next.js (App Router) + TypeScript + Tailwind CSS + Supabase website for **SHIFA STORES**, Medavakkam, Chennai.

## Key Capabilities

- **Sofa-First Catalogue (`/sofas`)**: Covers 1-seater, 2-seater, 3-seater, L-shaped, U-shaped, sectional, recliner, sofa beds, premium luxury, and custom-made sofas with search and multi-attribute filtering.
- **Interactive Customizer & Colour Stock (`/products/[slug]`)**: Customers choose colour preferences (with per-colour stock status), upholstery fabrics, seating configurations, cushion firmness, leg finishes, and custom room notes before generating a pre-filled WhatsApp quotation or calling `+91 7299898688`.
- **Quotation-Only Business Model**: No online checkout, shopping cart, or payment gateway. Pricing directs to phone/WhatsApp unless explicitly toggled per product in Admin.
- **Showroom Admin Dashboard (`/admin`)**: Supabase Auth + `admin_profiles` authorization for adding/editing sofas, managing colour preferences & per-colour stock, customization options, categories, customer enquiries, and showroom contact settings.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL`.
3. Provision Supabase:
   - Run `supabase/schema.sql` in your Supabase SQL Editor.
   - Create an admin user in **Authentication -> Users**.
   - Insert that user's UUID into `public.admin_profiles`:
     ```sql
     INSERT INTO public.admin_profiles (id, full_name, role, is_active)
     VALUES ('<USER-UUID>', 'Shifa Stores Owner', 'owner', true);
     ```
4. Start development server:
   ```bash
   npm run dev
   ```

## Deployment (Vercel / Cloudflare Pages)

- Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` in your hosting environment variables.
- Connect your custom domain directly in Vercel or Cloudflare Pages free tier.
