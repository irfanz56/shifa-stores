import type { ShowroomSettings } from '@/types/showroom';
import { DEFAULT_SHOWROOM_SETTINGS, SITE_URL } from '@/config/showroom';

export function normalizePhoneForWhatsApp(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildTelHref(phone: string): string {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return `tel:${hasPlus ? '+' : ''}${digits}`;
}

export interface WhatsAppProductQuoteParams {
  productName: string;
  productCode: string;
  productSlug: string;
  selectedColor?: string;
  selectedFabric?: string;
  selectedConfig?: string;
  selectedFirmness?: string;
  selectedLegFinish?: string;
  dynamicSelections?: Record<string, string>;
  customNote?: string;
  originUrl?: string;
  settings?: ShowroomSettings;
}

export function buildProductWhatsAppUrl(params: WhatsAppProductQuoteParams): string {
  const settings = params.settings ?? DEFAULT_SHOWROOM_SETTINGS;
  const waDigits = normalizePhoneForWhatsApp(settings.whatsappNumber);
  const baseUrl = (params.originUrl || SITE_URL).replace(/\/+$/, '');
  const productUrl = `${baseUrl}/products/${params.productSlug}`;

  const lines: string[] = [
    `Hello ${settings.showroomName}, I am interested in the following product.`,
    '',
    `Product: ${params.productName}`,
    `Product ID: ${params.productCode}`,
  ];

  if (params.selectedColor) {
    lines.push(`Colour: ${params.selectedColor}`);
  }
  if (params.selectedFabric) {
    lines.push(`Material / Fabric: ${params.selectedFabric}`);
  }
  if (params.selectedConfig) {
    lines.push(`Configuration: ${params.selectedConfig}`);
  }
  if (params.selectedFirmness) {
    lines.push(`Cushion Comfort: ${params.selectedFirmness}`);
  }
  if (params.selectedLegFinish) {
    lines.push(`Leg Finish: ${params.selectedLegFinish}`);
  }
  if (params.dynamicSelections) {
    Object.entries(params.dynamicSelections).forEach(([groupName, value]) => {
      if (value) lines.push(`${groupName}: ${value}`);
    });
  }
  if (params.customNote?.trim()) {
    lines.push(`Custom Dimensions / Note: ${params.customNote.trim()}`);
  }

  lines.push(`Website: ${productUrl}`);
  lines.push('');
  lines.push('Please share the price, availability and further details.');

  return `https://wa.me/${waDigits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsAppUrl(
  message?: string,
  settings: ShowroomSettings = DEFAULT_SHOWROOM_SETTINGS
): string {
  const waDigits = normalizePhoneForWhatsApp(settings.whatsappNumber);
  const defaultMsg =
    message ||
    `Hello ${settings.showroomName}, I would like to enquire about your sofa collections and request a showroom quote.`;
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(defaultMsg)}`;
}

export function buildShortlistWhatsAppUrl(
  items: Array<{ name: string; productCode: string; selectedColor?: string }>,
  settings: ShowroomSettings = DEFAULT_SHOWROOM_SETTINGS
): string {
  const waDigits = normalizePhoneForWhatsApp(settings.whatsappNumber);
  const listLines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (${item.productCode})${
        item.selectedColor ? ` — Colour: ${item.selectedColor}` : ''
      }`
  );
  const message = [
    `Hello ${settings.showroomName}, I would like price & availability details for these shortlisted sofas:`,
    '',
    ...listLines,
    '',
    'Please share quotations and showroom stock status.',
  ].join('\n');
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}
