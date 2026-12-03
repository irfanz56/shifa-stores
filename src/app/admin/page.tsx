import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminOverviewData } from '@/services/showroom-service';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Showroom Admin Dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const overview = await getAdminOverviewData();

  if (!overview.isConfigured || !overview.isAuthorized) {
    redirect('/admin/login');
  }

  return (
    <AdminDashboardClient
      userEmail={overview.userEmail || 'Admin'}
      initialProducts={overview.products}
      initialCategories={overview.categories}
      initialCustomizationGroups={overview.customizationGroups}
      initialEnquiries={overview.enquiries}
      initialHomepageSections={overview.homepageSections}
      initialBanners={overview.promotionalBanners}
      initialSettings={overview.settings}
    />
  );
}
