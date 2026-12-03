import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminOverviewData } from '@/services/showroom-service';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const overview = await getAdminOverviewData();

  if (overview.isAuthorized) {
    redirect('/admin');
  }

  return (
    <AdminLoginForm
      isConfigured={overview.isConfigured}
      unauthorizedEmail={overview.userEmail}
    />
  );
}
