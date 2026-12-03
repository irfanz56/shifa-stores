import type { AvailabilityStatus, EnquiryStatus, VisibilityStatus } from '@/types/showroom';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getAvailabilityLabel(status: AvailabilityStatus, stockCount?: number): string {
  switch (status) {
    case 'available':
    case 'in_stock':
      if (typeof stockCount === 'number' && stockCount > 0) {
        return `Available in Stock (${stockCount} ${stockCount === 1 ? 'unit' : 'units'})`;
      }
      return 'Available in Showroom';
    case 'made_to_order':
      return 'Custom Made to Order';
    case 'temporarily_unavailable':
      return 'Temporarily Unavailable';
    case 'discontinued':
      return 'Discontinued';
    case 'out_of_stock':
    default:
      return 'Out of Stock';
  }
}

export function getAvailabilityTone(status: AvailabilityStatus): string {
  switch (status) {
    case 'available':
    case 'in_stock':
      return 'bg-[#626B54]/12 text-[#47503B] border-[#626B54]/30';
    case 'made_to_order':
      return 'bg-[#A99C8B]/18 text-[#5F5446] border-[#A99C8B]/40';
    case 'temporarily_unavailable':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'discontinued':
    case 'out_of_stock':
    default:
      return 'bg-[#252525]/8 text-[#636363] border-[#252525]/15';
  }
}

export function getVisibilityLabel(status: VisibilityStatus): string {
  switch (status) {
    case 'published':
      return 'Published';
    case 'draft':
      return 'Draft';
    case 'archived':
      return 'Archived';
  }
}

export function getEnquiryStatusLabel(status: EnquiryStatus): string {
  switch (status) {
    case 'new':
      return 'New';
    case 'pending':
      return 'Pending';
    case 'contacted':
      return 'Contacted';
    case 'quotation_shared':
      return 'Quotation Shared';
    case 'converted':
      return 'Converted';
    case 'closed':
    case 'completed':
      return 'Closed';
  }
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function generateProductSku(prefix = 'SOF'): string {
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${suffix}`;
}
