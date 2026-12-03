'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Copy,
  Edit3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Search,
  Settings,
  Sliders,
  Trash2,
} from 'lucide-react';
import type {
  AvailabilityStatus,
  Category,
  CategorySection,
  CustomizationGroup,
  Enquiry,
  EnquiryStatus,
  HomepageSectionContent,
  Product,
  PromotionalBanner,
  ShowroomSettings,
  VisibilityStatus,
} from '@/types/showroom';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { ShifaLogo } from '@/components/brand/ShifaLogo';
import { getEnquiryStatusLabel, slugify } from '@/lib/format';
import { ProductEditorModal } from './ProductEditorModal';

interface AdminDashboardClientProps {
  userEmail: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialCustomizationGroups: CustomizationGroup[];
  initialEnquiries: Enquiry[];
  initialHomepageSections: HomepageSectionContent[];
  initialBanners: PromotionalBanner[];
  initialSettings: ShowroomSettings;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'customizations'
  | 'enquiries'
  | 'content';

export function AdminDashboardClient({
  userEmail,
  initialProducts,
  initialCategories,
  initialCustomizationGroups,
  initialEnquiries,
  initialHomepageSections,
  initialBanners,
  initialSettings,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VisibilityStatus>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catSection, setCatSection] = useState<CategorySection>('sofa');
  const [catParentId, setCatParentId] = useState('');
  const [catImageUrl, setCatImageUrl] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState(11);

  // Customization Groups State
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [optGroupId, setOptGroupId] = useState(
    initialCustomizationGroups[0]?.id ?? ''
  );
  const [optName, setOptName] = useState('');
  const [optDesc, setOptDesc] = useState('');
  const [optHex, setOptHex] = useState('');

  // Enquiries State
  const [enqSearch, setEnqSearch] = useState('');
  const [enqStatusFilter, setEnqStatusFilter] = useState<string>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // CMS & Settings State
  const heroSec = initialHomepageSections.find((s) => s.sectionKey === 'hero');
  const aboutSec = initialHomepageSections.find((s) => s.sectionKey === 'about_intro');
  const [heroTitle, setHeroTitle] = useState(heroSec?.title ?? '');
  const [heroSubtitle, setHeroSubtitle] = useState(heroSec?.subtitle ?? '');
  const [heroBody, setHeroBody] = useState(heroSec?.body ?? '');
  const [heroImage, setHeroImage] = useState(
    heroSec?.imageUrl ?? '/images/sofas/hero-living-room.jpg'
  );
  const [aboutTitle, setAboutTitle] = useState(aboutSec?.title ?? '');
  const [aboutBody, setAboutBody] = useState(aboutSec?.body ?? '');

  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerBadge, setBannerBadge] = useState('');
  const [bannerCtaLabel, setBannerCtaLabel] = useState('Explore');
  const [bannerCtaHref, setBannerCtaHref] = useState('/sofas');
  const [bannerImage, setBannerImage] = useState('/images/sofas/showroom-interior.jpg');

  const [settingsForm, setSettingsForm] = useState<ShowroomSettings>(initialSettings);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  // Overview KPIs
  const totalProducts = initialProducts.length;
  const publishedCount = initialProducts.filter(
    (p) => p.visibilityStatus === 'published' && p.isPublished
  ).length;
  const draftCount = initialProducts.filter((p) => p.visibilityStatus === 'draft').length;
  const featuredCount = initialProducts.filter((p) => p.isFeatured).length;
  const outOfStockCount = initialProducts.filter(
    (p) => p.availability === 'out_of_stock'
  ).length;
  const pendingEnquiriesCount = initialEnquiries.filter(
    (e) => e.status === 'new' || e.status === 'pending'
  ).length;

  const quickUpdateProduct = async (
    id: string,
    patch: {
      stockCount?: number;
      availability?: AvailabilityStatus;
      visibilityStatus?: VisibilityStatus;
      isFeatured?: boolean;
      isNewArrival?: boolean;
      isBestSeller?: boolean;
      isPublished?: boolean;
    }
  ) => {
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, mode: 'quick', ...patch }),
    });
    if (res.ok) {
      showNotice('Product updated');
      router.refresh();
    }
  };

  const duplicateProduct = async (sourceId: string) => {
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'duplicate', sourceId }),
    });
    if (res.ok) {
      showNotice('Product duplicated as Draft');
      router.refresh();
    }
  };

  const deleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      showNotice('Product deleted');
      router.refresh();
    }
  };

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: catName,
        slug: slugify(catName),
        parentId: catParentId || null,
        section: catSection,
        imageUrl: catImageUrl || null,
        description: catDesc,
        sortOrder: Number(catOrder),
        isActive: true,
      }),
    });
    if (res.ok) {
      setCatName('');
      setCatDesc('');
      setCatImageUrl('');
      showNotice('Category created');
      router.refresh();
    }
  };

  const deleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category?')) return;
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      showNotice('Category deleted');
      router.refresh();
    } else {
      showNotice('Reassign products before deleting this category');
    }
  };

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/customizations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: groupName,
        slug: slugify(groupName),
        description: groupDesc,
        isActive: true,
        sortOrder: initialCustomizationGroups.length + 1,
      }),
    });
    if (res.ok) {
      setGroupName('');
      setGroupDesc('');
      showNotice('Customization group created');
      router.refresh();
    }
  };

  const createOption = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/customizations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'option',
        groupId: optGroupId,
        optionName: optName,
        description: optDesc,
        hexColor: optHex || null,
        isActive: true,
        sortOrder: 0,
      }),
    });
    if (res.ok) {
      setOptName('');
      setOptDesc('');
      setOptHex('');
      showNotice('Customization option added');
      router.refresh();
    }
  };

  const deleteCustomizationItem = async (id: string, kind: 'group' | 'option') => {
    const res = await fetch(
      `/api/admin/customizations?id=${encodeURIComponent(id)}&kind=${kind}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      showNotice('Removed');
      router.refresh();
    }
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const res = await fetch('/api/admin/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showNotice(`Status updated to ${getEnquiryStatusLabel(status)}`);
      router.refresh();
    }
  };

  const addEnquiryNote = async (enquiryId: string) => {
    const note = noteDrafts[enquiryId]?.trim();
    if (!note) return;
    const res = await fetch('/api/admin/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enquiryId, note }),
    });
    if (res.ok) {
      setNoteDrafts((p) => ({ ...p, [enquiryId]: '' }));
      showNotice('Internal note saved');
      router.refresh();
    }
  };

  const deleteEnquiry = async (id: string) => {
    if (!window.confirm('Delete this enquiry record?')) return;
    const res = await fetch(`/api/admin/enquiries?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      showNotice('Enquiry deleted');
      router.refresh();
    }
  };

  const saveCmsSections = async (e: React.FormEvent) => {
    e.preventDefault();
    await Promise.all([
      fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionKey: 'hero',
          title: heroTitle,
          subtitle: heroSubtitle,
          body: heroBody,
          imageUrl: heroImage,
          ctaLabel: 'Explore Collection',
          ctaHref: '/sofas',
          isVisible: true,
          sortOrder: 1,
        }),
      }),
      fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionKey: 'about_intro',
          title: aboutTitle,
          subtitle: `About ${settingsForm.showroomName}`,
          body: aboutBody,
          imageUrl: '/images/sofas/showroom-interior.jpg',
          ctaLabel: 'Browse Sofa Collection',
          ctaHref: '/sofas',
          isVisible: true,
          sortOrder: 2,
        }),
      }),
    ]);
    showNotice('Homepage & About content saved');
    router.refresh();
  };

  const createBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'banner',
        title: bannerTitle,
        subtitle: bannerSubtitle,
        badgeText: bannerBadge,
        ctaLabel: bannerCtaLabel,
        ctaHref: bannerCtaHref,
        imageUrl: bannerImage,
        isActive: true,
        sortOrder: initialBanners.length + 1,
      }),
    });
    if (res.ok) {
      setBannerTitle('');
      setBannerSubtitle('');
      setBannerBadge('');
      showNotice('Promotional banner added');
      router.refresh();
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      showNotice('Showroom settings saved');
      router.refresh();
    }
  };

  const filteredProducts = initialProducts.filter((p) => {
    if (statusFilter !== 'all' && p.visibilityStatus !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.productCode.toLowerCase().includes(q) ||
      (p.categoryName ?? '').toLowerCase().includes(q)
    );
  });

  const filteredEnquiries = initialEnquiries.filter((e) => {
    if (enqStatusFilter !== 'all' && e.status !== enqStatusFilter) return false;
    const q = enqSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      e.customerName.toLowerCase().includes(q) ||
      e.customerPhone.toLowerCase().includes(q) ||
      (e.productNameSnapshot ?? '').toLowerCase().includes(q) ||
      e.message.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <header className="border-b border-[#DED8CE] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <ShifaLogo
            showroomName={initialSettings.showroomName}
            tagline="Private Admin Console"
          />
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-[#73695C]">{userEmail}</span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-[#DED8CE] px-3 py-2 font-medium text-[#252525] hover:border-[#252525]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Showroom</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-[#252525] px-3 py-2 font-medium text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: `Products (${totalProducts})`, icon: Package },
            { id: 'categories', label: `Categories (${initialCategories.length})`, icon: FolderTree },
            { id: 'customizations', label: 'Customizations', icon: Sliders },
            { id: 'enquiries', label: `Enquiries (${initialEnquiries.length})`, icon: MessageSquare },
            { id: 'content', label: 'Content & Settings', icon: Settings },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold tracking-[0.08em] whitespace-nowrap uppercase transition-colors ${
                  active
                    ? 'border-[#626B54] text-[#252525]'
                    : 'border-transparent text-[#73695C] hover:text-[#252525]'
                }`}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {toast && (
        <div className="fixed right-6 bottom-6 z-50 border border-[#626B54] bg-[#252525] px-4 py-3 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { label: 'Total Products', value: totalProducts },
                { label: 'Published Live', value: publishedCount },
                { label: 'Draft Products', value: draftCount },
                { label: 'Featured on Home', value: featuredCount },
                { label: 'Out of Stock', value: outOfStockCount },
                { label: 'Total Categories', value: initialCategories.length },
                { label: 'Total Enquiries', value: initialEnquiries.length },
                { label: 'New / Pending Enquiries', value: pendingEnquiriesCount },
              ].map((stat) => (
                <div key={stat.label} className="border border-[#DED8CE] bg-white p-5">
                  <p className="text-[11px] font-medium tracking-[0.12em] text-[#73695C] uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#252525]">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="border border-[#DED8CE] bg-white p-6">
                <div className="flex items-center justify-between border-b border-[#EDE8DF] pb-3">
                  <h2 className="font-serif text-2xl text-[#252525]">
                    Recently Updated Products
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('products')}
                    className="text-xs font-medium text-[#626B54] underline"
                  >
                    Manage All
                  </button>
                </div>
                <ul className="mt-4 divide-y divide-[#EDE8DF] text-xs">
                  {initialProducts.slice(0, 5).map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-semibold text-[#252525]">{p.name}</p>
                        <p className="text-[#73695C]">
                          {p.productCode} · {p.visibilityStatus} · {p.stockCount} units
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setEditorOpen(true);
                        }}
                        className="border border-[#DED8CE] px-2.5 py-1 hover:border-[#252525]"
                      >
                        Edit
                      </button>
                    </li>
                  ))}
                  {initialProducts.length === 0 && (
                    <li className="py-4 text-[#73695C]">No live products added yet.</li>
                  )}
                </ul>
              </div>

              <div className="border border-[#DED8CE] bg-white p-6">
                <div className="flex items-center justify-between border-b border-[#EDE8DF] pb-3">
                  <h2 className="font-serif text-2xl text-[#252525]">
                    Recent Customer Enquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('enquiries')}
                    className="text-xs font-medium text-[#626B54] underline"
                  >
                    View All
                  </button>
                </div>
                <ul className="mt-4 divide-y divide-[#EDE8DF] text-xs">
                  {initialEnquiries.slice(0, 5).map((e) => (
                    <li key={e.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-semibold text-[#252525]">
                          {e.customerName} ({e.customerPhone})
                        </p>
                        <p className="text-[#73695C]">
                          {e.productNameSnapshot || e.selectedConfig || 'General'}
                        </p>
                      </div>
                      <span className="border border-[#DED8CE] bg-[#F7F5F0] px-2 py-0.5 text-[10px] uppercase">
                        {getEnquiryStatusLabel(e.status)}
                      </span>
                    </li>
                  ))}
                  {initialEnquiries.length === 0 && (
                    <li className="py-4 text-[#73695C]">No enquiries received yet.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#73695C]" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, SKU, category..."
                    className="w-full border border-[#DED8CE] bg-white py-2.5 pr-4 pl-9 text-sm outline-none focus:border-[#626B54]"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | VisibilityStatus)
                  }
                  className="border border-[#DED8CE] bg-white px-3 py-2.5 text-xs font-medium"
                >
                  <option value="all">All Visibility</option>
                  <option value="published">Published</option>
                  <option value="draft">Drafts</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setEditorOpen(true);
                }}
                className="inline-flex items-center gap-2 bg-[#626B54] px-5 py-2.5 text-xs font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#4E5642]"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Product</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-[#DED8CE] bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DED8CE] bg-[#EDE8DF]/60 text-[11px] font-semibold tracking-[0.08em] text-[#5F5446] uppercase">
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Visibility</th>
                    <th className="px-4 py-3">Availability &amp; Stock</th>
                    <th className="px-4 py-3">Flags</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE8DF]">
                  {filteredProducts.map((p) => {
                    const thumb =
                      p.images[0]?.imageUrl || '/images/sofas/l-shaped-chenille.jpg';
                    return (
                      <tr key={p.id} className="hover:bg-[#F7F5F0]/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-16 shrink-0 bg-[#EDE8DF]">
                              <Image
                                src={thumb}
                                alt={p.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-[#252525]">{p.name}</p>
                              <p className="text-[11px] text-[#73695C]">
                                {p.productCode} · {p.categoryName || p.section}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            defaultValue={p.visibilityStatus}
                            onChange={(e) =>
                              quickUpdateProduct(p.id, {
                                visibilityStatus: e.target.value as VisibilityStatus,
                              })
                            }
                            className="border border-[#DED8CE] bg-[#F7F5F0] px-2 py-1 text-xs"
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <select
                              defaultValue={p.availability}
                              onChange={(e) =>
                                quickUpdateProduct(p.id, {
                                  availability: e.target.value as AvailabilityStatus,
                                })
                              }
                              className="border border-[#DED8CE] bg-[#F7F5F0] px-2 py-1 text-xs"
                            >
                              <option value="in_stock">In Stock</option>
                              <option value="made_to_order">Made to Order</option>
                              <option value="out_of_stock">Out of Stock</option>
                              <option value="temporarily_unavailable">Temp Unavailable</option>
                              <option value="discontinued">Discontinued</option>
                            </select>
                            <input
                              type="number"
                              min={0}
                              defaultValue={p.stockCount}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (val !== p.stockCount) {
                                  quickUpdateProduct(p.id, { stockCount: val });
                                }
                              }}
                              className="w-16 border border-[#DED8CE] bg-[#F7F5F0] px-2 py-1 text-xs"
                              title="Total stock units"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                quickUpdateProduct(p.id, { isFeatured: !p.isFeatured })
                              }
                              className={`border px-2 py-0.5 text-[10px] uppercase ${
                                p.isFeatured
                                  ? 'border-[#252525] bg-[#252525] text-white'
                                  : 'border-[#DED8CE] text-[#73695C]'
                              }`}
                            >
                              Featured
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                quickUpdateProduct(p.id, { isBestSeller: !p.isBestSeller })
                              }
                              className={`border px-2 py-0.5 text-[10px] uppercase ${
                                p.isBestSeller
                                  ? 'border-[#626B54] bg-[#626B54] text-white'
                                  : 'border-[#DED8CE] text-[#73695C]'
                              }`}
                            >
                              Best Seller
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                quickUpdateProduct(p.id, { isNewArrival: !p.isNewArrival })
                              }
                              className={`border px-2 py-0.5 text-[10px] uppercase ${
                                p.isNewArrival
                                  ? 'border-[#A99C8B] bg-[#A99C8B] text-white'
                                  : 'border-[#DED8CE] text-[#73695C]'
                              }`}
                            >
                              New
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(p);
                                setEditorOpen(true);
                              }}
                              className="inline-flex items-center gap-1 border border-[#DED8CE] bg-white px-2 py-1 text-xs hover:border-[#252525]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateProduct(p.id)}
                              className="border border-[#DED8CE] bg-white p-1 text-[#4F4D49] hover:border-[#252525]"
                              title="Duplicate as draft"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(p.id, p.name)}
                              className="border border-[#DED8CE] bg-white p-1 text-red-700 hover:border-red-700"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CATEGORIES */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={createCategory}
              className="space-y-4 border border-[#DED8CE] bg-white p-6 lg:col-span-4"
            >
              <h2 className="font-serif text-2xl text-[#252525]">
                Add Category / Subcategory
              </h2>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Name *</label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Department
                </label>
                <select
                  value={catSection}
                  onChange={(e) => setCatSection(e.target.value as CategorySection)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  <option value="sofa">Sofas</option>
                  <option value="furniture">Other Furniture</option>
                  <option value="electronics">Electronics</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Parent Category (leave empty for top-level)
                </label>
                <select
                  value={catParentId}
                  onChange={(e) => setCatParentId(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  <option value="">Top-Level Category</option>
                  {initialCategories
                    .filter((c) => c.section === catSection && !c.parentId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Category Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={catImageUrl}
                  onChange={(e) => setCatImageUrl(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Display Order
                </label>
                <input
                  type="number"
                  value={catOrder}
                  onChange={(e) => setCatOrder(Number(e.target.value))}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#626B54] py-2.5 text-xs font-semibold tracking-[0.1em] text-white uppercase"
              >
                Create Category
              </button>
            </form>

            <div className="border border-[#DED8CE] bg-white lg:col-span-8">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DED8CE] bg-[#EDE8DF]/60 text-[11px] font-semibold uppercase">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE8DF]">
                  {initialCategories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="px-4 py-3">{cat.sortOrder}</td>
                      <td className="px-4 py-3 font-medium text-[#252525]">{cat.name}</td>
                      <td className="px-4 py-3 uppercase text-[#73695C]">{cat.section}</td>
                      <td className="px-4 py-3 text-[#73695C]">
                        {cat.parentId ? 'Subcategory' : 'Primary'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          className="text-red-700 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: REUSABLE CUSTOMIZATION GROUPS */}
        {tab === 'customizations' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              <form
                onSubmit={createGroup}
                className="space-y-3 border border-[#DED8CE] bg-white p-6"
              >
                <h2 className="font-serif text-2xl text-[#252525]">
                  New Customization Group
                </h2>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Group name (e.g. Armrest Style)"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-[#252525] py-2.5 text-xs font-semibold text-white uppercase"
                >
                  Create Group
                </button>
              </form>

              <form
                onSubmit={createOption}
                className="space-y-3 border border-[#DED8CE] bg-white p-6"
              >
                <h2 className="font-serif text-2xl text-[#252525]">Add Option to Group</h2>
                <select
                  required
                  value={optGroupId}
                  onChange={(e) => setOptGroupId(e.target.value)}
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  {initialCustomizationGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={optName}
                  onChange={(e) => setOptName(e.target.value)}
                  placeholder="Option name (e.g. Track Arm)"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={optDesc}
                  onChange={(e) => setOptDesc(e.target.value)}
                  placeholder="Option description"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={optHex}
                  onChange={(e) => setOptHex(e.target.value)}
                  placeholder="Optional swatch hex (e.g. #626B54)"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-[#626B54] py-2.5 text-xs font-semibold text-white uppercase"
                >
                  Add Option
                </button>
              </form>
            </div>

            <div className="space-y-4 lg:col-span-8">
              {initialCustomizationGroups.map((grp) => (
                <div key={grp.id} className="border border-[#DED8CE] bg-white p-5">
                  <div className="flex items-center justify-between border-b border-[#EDE8DF] pb-3">
                    <div>
                      <h3 className="font-serif text-2xl text-[#252525]">{grp.name}</h3>
                      <p className="text-xs text-[#73695C]">{grp.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCustomizationItem(grp.id, 'group')}
                      className="text-xs text-red-700 hover:underline"
                    >
                      Delete Group
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {grp.options.map((opt) => (
                      <span
                        key={opt.id}
                        className="inline-flex items-center gap-2 border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                      >
                        {opt.hexColor && (
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: opt.hexColor }}
                          />
                        )}
                        <span>{opt.optionName}</span>
                        <button
                          type="button"
                          onClick={() => deleteCustomizationItem(opt.id, 'option')}
                          className="text-red-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {grp.options.length === 0 && (
                      <span className="text-xs text-[#73695C]">
                        No options yet—add options using the form on the left.
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: ENQUIRIES & INTERNAL NOTES */}
        {tab === 'enquiries' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#73695C]" />
                <input
                  type="search"
                  value={enqSearch}
                  onChange={(e) => setEnqSearch(e.target.value)}
                  placeholder="Search customer, phone, sofa..."
                  className="w-full border border-[#DED8CE] bg-white py-2 pr-4 pl-9 text-sm"
                />
              </div>
              <select
                value={enqStatusFilter}
                onChange={(e) => setEnqStatusFilter(e.target.value)}
                className="border border-[#DED8CE] bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="quotation_shared">Quotation Shared</option>
                <option value="converted">Converted</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="border border-[#DED8CE] bg-white p-10 text-center text-sm text-[#4F4D49]">
                No matching enquiries found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEnquiries.map((enq) => (
                  <div key={enq.id} className="border border-[#DED8CE] bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDE8DF] pb-3">
                      <div>
                        <p className="text-sm font-semibold text-[#252525]">
                          {enq.customerName} ·{' '}
                          <a
                            href={`tel:${enq.customerPhone}`}
                            className="text-[#626B54] underline"
                          >
                            {enq.customerPhone}
                          </a>
                        </p>
                        <p className="mt-0.5 text-xs text-[#73695C]">
                          {enq.productNameSnapshot || enq.selectedConfig || 'General Showroom Enquiry'}{' '}
                          {enq.productCodeSnapshot ? `(${enq.productCodeSnapshot})` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            updateEnquiryStatus(
                              enq.id,
                              e.target.value as EnquiryStatus
                            )
                          }
                          className="border border-[#DED8CE] bg-[#F7F5F0] px-2.5 py-1.5 text-xs"
                        >
                          <option value="new">New</option>
                          <option value="pending">Pending</option>
                          <option value="contacted">Contacted</option>
                          <option value="quotation_shared">Quotation Shared</option>
                          <option value="converted">Converted</option>
                          <option value="closed">Closed</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(enq.id)}
                          className="border border-[#DED8CE] p-1.5 text-red-700"
                          title="Delete enquiry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-[#4F4D49]">{enq.message}</p>

                    {/* Internal Notes */}
                    <div className="mt-4 border-t border-[#EDE8DF] pt-3">
                      <p className="text-[11px] font-semibold tracking-[0.08em] text-[#73695C] uppercase">
                        Internal Showroom Notes
                      </p>
                      {(enq.notes ?? []).length > 0 && (
                        <ul className="mt-2 space-y-1.5 text-xs">
                          {(enq.notes ?? []).map((n) => (
                            <li
                              key={n.id}
                              className="border-l-2 border-[#626B54] bg-[#F7F5F0] px-3 py-1.5"
                            >
                              <span className="font-medium text-[#252525]">{n.note}</span>{' '}
                              <span className="text-[10px] text-[#73695C]">
                                — {n.authorEmail}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={noteDrafts[enq.id] ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((p) => ({ ...p, [enq.id]: e.target.value }))
                          }
                          placeholder="Add internal follow-up note..."
                          className="flex-1 border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => addEnquiryNote(enq.id)}
                          className="bg-[#252525] px-3 py-1.5 text-xs font-medium text-white"
                        >
                          Add Note
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: CONTENT CMS & SETTINGS */}
        {tab === 'content' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* CMS Content & Banners */}
            <div className="space-y-6">
              <form
                onSubmit={saveCmsSections}
                className="space-y-4 border border-[#DED8CE] bg-white p-6"
              >
                <div className="flex items-center gap-2">
                  <LayoutTemplate className="h-4 w-4 text-[#626B54]" />
                  <h2 className="font-serif text-2xl text-[#252525]">
                    Homepage &amp; About Content
                  </h2>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Hero Eyebrow Subtitle
                  </label>
                  <input
                    type="text"
                    value={heroSubtitle}
                    onChange={(e) => setHeroSubtitle(e.target.value)}
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Hero Main Headline
                  </label>
                  <input
                    type="text"
                    value={heroTitle}
                    onChange={(e) => setHeroTitle(e.target.value)}
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Hero Description
                  </label>
                  <textarea
                    rows={3}
                    value={heroBody}
                    onChange={(e) => setHeroBody(e.target.value)}
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Hero Image URL
                  </label>
                  <input
                    type="text"
                    value={heroImage}
                    onChange={(e) => setHeroImage(e.target.value)}
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    About Us Headline
                  </label>
                  <input
                    type="text"
                    value={aboutTitle}
                    onChange={(e) => setAboutTitle(e.target.value)}
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    About Us Story
                  </label>
                  <textarea
                    rows={3}
                    value={aboutBody}
                    onChange={(e) => setAboutBody(e.target.value)}
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#626B54] px-5 py-2.5 text-xs font-semibold text-white uppercase"
                >
                  Save Website Content
                </button>
              </form>

              <form
                onSubmit={createBanner}
                className="space-y-3 border border-[#DED8CE] bg-white p-6"
              >
                <h3 className="font-serif text-2xl text-[#252525]">
                  Promotional Banners
                </h3>
                <input
                  type="text"
                  required
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="Banner headline"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={bannerBadge}
                  onChange={(e) => setBannerBadge(e.target.value)}
                  placeholder="Badge text (e.g. Custom Atelier)"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={bannerSubtitle}
                  onChange={(e) => setBannerSubtitle(e.target.value)}
                  placeholder="Banner description"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={bannerCtaLabel}
                    onChange={(e) => setBannerCtaLabel(e.target.value)}
                    placeholder="Button text"
                    className="border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={bannerCtaHref}
                    onChange={(e) => setBannerCtaHref(e.target.value)}
                    placeholder="Button link (/sofas)"
                    className="border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                  placeholder="Banner image URL"
                  className="w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="bg-[#252525] px-4 py-2 text-xs font-semibold text-white uppercase"
                >
                  Add Promotional Banner
                </button>

                {initialBanners.length > 0 && (
                  <ul className="mt-4 divide-y divide-[#EDE8DF] border-t border-[#EDE8DF] pt-3 text-xs">
                    {initialBanners.map((b) => (
                      <li key={b.id} className="flex items-center justify-between py-2">
                        <span className="font-medium text-[#252525]">{b.title}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(
                              `/api/admin/content?id=${encodeURIComponent(b.id)}`,
                              { method: 'DELETE' }
                            );
                            router.refresh();
                          }}
                          className="text-red-700"
                        >
                          Delete
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </form>
            </div>

            {/* Central Showroom Settings */}
            <form
              onSubmit={saveSettings}
              className="space-y-4 self-start border border-[#DED8CE] bg-white p-6"
            >
              <h2 className="font-serif text-2xl text-[#252525]">
                Central Showroom Settings
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Showroom Name
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.showroomName}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, showroomName: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, whatsappNumber: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Telephone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.phoneNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, phoneNumber: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settingsForm.email}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, email: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Google Maps Link
                  </label>
                  <input
                    type="url"
                    required
                    value={settingsForm.googleMapsUrl}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, googleMapsUrl: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#252525]">
                    Logo Image URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.logoUrl ?? ''}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        logoUrl: e.target.value || null,
                      }))
                    }
                    placeholder="Leave blank for architectural monogram SVG"
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#252525]">
                    Full Address
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={settingsForm.address}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, address: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#252525]">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settingsForm.socialLinks.instagram}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        socialLinks: { ...s.socialLinks, instagram: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-[#626B54] px-6 py-3 text-xs font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#4E5642]"
              >
                Save Showroom Settings
              </button>
            </form>
          </div>
        )}
      </main>

      {editorOpen && (
        <ProductEditorModal
          product={editingProduct}
          categories={initialCategories}
          customizationGroups={initialCustomizationGroups}
          onClose={() => setEditorOpen(false)}
          onSaved={() => {
            setEditorOpen(false);
            showNotice('Product saved successfully');
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
