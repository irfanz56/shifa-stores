import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlug, getShowroomSettings } from '@/services/showroom-service';
import { SITE_URL } from '@/config/showroom';
import { ProductDetailClient } from '@/components/catalog/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ product }, settings] = await Promise.all([
    getProductBySlug(slug),
    getShowroomSettings(),
  ]);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const primaryImage =
    product.images.find((i) => i.isPrimary)?.imageUrl ||
    product.images[0]?.imageUrl ||
    '/images/sofas/hero-living-room.jpg';

  const title = `${product.name} (${product.productCode})`;
  const description = `${product.shortDescription || product.description} Available at ${settings.showroomName}, Medavakkam. Call or WhatsApp ${settings.phoneNumber} for pricing and custom colours.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${settings.showroomName}`,
      description,
      url: `${SITE_URL}/products/${product.slug}`,
      images: [{ url: primaryImage, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ product, relatedProducts }, settings] = await Promise.all([
    getProductBySlug(slug),
    getShowroomSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const primaryImage =
    product.images.find((i) => i.isPrimary)?.imageUrl ||
    product.images[0]?.imageUrl ||
    '/images/sofas/hero-living-room.jpg';

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.productCode,
    description: product.description,
    image: `${SITE_URL}${primaryImage.startsWith('/') ? primaryImage : `/${primaryImage}`}`,
    brand: {
      '@type': 'Brand',
      name: settings.showroomName,
    },
    ...(product.showPrice && product.price !== null
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: settings.currency,
            price: product.price,
            availability:
              product.availability === 'out_of_stock'
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}
