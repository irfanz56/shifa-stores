import type { Metadata } from 'next';
import { getCategories, getPublishedProducts } from '@/services/showroom-service';
import { SofaCatalogClient } from '@/components/catalog/SofaCatalogClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sofa Collection — 1-Seater, 2-Seater, 3-Seater, L-Shaped, U-Shaped & Custom Sofas',
  description:
    'Browse the complete sofa collection at SHIFA STORES Medavakkam. Filter by sofa type, seating capacity, colour preference, fabric, and showroom availability.',
};

export default async function SofasPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [categories, { products, isUsingDemoData }] = await Promise.all([
    getCategories('sofa'),
    getPublishedProducts('sofa'),
  ]);

  return (
    <SofaCatalogClient
      initialProducts={products}
      categories={categories}
      initialCategorySlug={params.category || 'all'}
      initialSearch={params.q || ''}
      isUsingDemoData={isUsingDemoData}
    />
  );
}
