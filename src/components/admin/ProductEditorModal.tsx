'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUp, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import type {
  AvailabilityStatus,
  Category,
  CategorySection,
  ColorPreference,
  CustomizationGroup,
  Product,
  ProductSpecification,
  VisibilityStatus,
} from '@/types/showroom';
import {
  DEFAULT_CUSHION_FIRMNESS,
  DEFAULT_FABRIC_OPTIONS,
  DEFAULT_LEG_FINISHES,
} from '@/config/showroom';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { generateProductSku, slugify } from '@/lib/format';

interface ProductEditorModalProps {
  product: Product | null;
  categories: Category[];
  customizationGroups: CustomizationGroup[];
  onClose: () => void;
  onSaved: () => void;
}

export function ProductEditorModal({
  product,
  categories,
  customizationGroups,
  onClose,
  onSaved,
}: ProductEditorModalProps) {
  const isEditing = Boolean(product);

  const [section, setSection] = useState<CategorySection>(product?.section ?? 'sofa');
  const sectionParentCategories = categories.filter(
    (c) => c.section === section && !c.parentId
  );

  const [name, setName] = useState(product?.name ?? '');
  const [productCode, setProductCode] = useState(
    product?.productCode ?? generateProductSku('SOF')
  );
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [categoryId, setCategoryId] = useState(
    product?.categoryId ?? sectionParentCategories[0]?.id ?? categories[0]?.id ?? ''
  );
  const [subcategoryId, setSubcategoryId] = useState(product?.subcategoryId ?? '');
  const [brand, setBrand] = useState(product?.brand ?? 'SHIFA STORES');
  const [tagsText, setTagsText] = useState(product?.tags.join(', ') ?? '');
  const [shortDescription, setShortDescription] = useState(
    product?.shortDescription ?? ''
  );
  const [description, setDescription] = useState(product?.description ?? '');

  // Dimensions & technical specs
  const [dimensions, setDimensions] = useState(product?.dimensions ?? '');
  const [lengthCm, setLengthCm] = useState(product?.lengthCm ?? '');
  const [widthCm, setWidthCm] = useState(product?.widthCm ?? '');
  const [heightCm, setHeightCm] = useState(product?.heightCm ?? '');
  const [depthCm, setDepthCm] = useState(product?.depthCm ?? '');
  const [weightKg, setWeightKg] = useState(product?.weightKg ?? '');
  const [seatingCapacity, setSeatingCapacity] = useState(
    product?.seatingCapacity ?? '3 Seater'
  );
  const [frameMaterial, setFrameMaterial] = useState(
    product?.frameMaterial ?? 'Kiln-dried Neem & Teak Hardwood'
  );
  const [upholsteryMaterial, setUpholsteryMaterial] = useState(
    product?.upholsteryMaterial ?? ''
  );
  const [foamType, setFoamType] = useState(product?.foamType ?? '40D HR Foam');
  const [fabricType, setFabricType] = useState(product?.fabricType ?? '');
  const [finish, setFinish] = useState(product?.finish ?? '');
  const [warrantyInfo, setWarrantyInfo] = useState(
    product?.warrantyInfo ?? '5 Years Frame Warranty'
  );
  const [countryOfManufacture, setCountryOfManufacture] = useState(
    product?.countryOfManufacture ?? 'India'
  );
  const [materialsText, setMaterialsText] = useState(
    product?.materials.join(', ') ?? 'Seasoned Hardwood Frame, 40D HR Foam'
  );

  // Colour Preferences & per-colour stock
  const [colors, setColors] = useState<ColorPreference[]>(
    product?.colors.length
      ? product.colors
      : [
          {
            id: 'col-default-1',
            name: 'Warm Ivory',
            hex: '#EAE4D8',
            availability: 'in_stock',
            stockCount: 2,
          },
        ]
  );

  // Per-product Customizations
  const [fabrics, setFabrics] = useState<string[]>(
    product?.customizations.fabrics.length
      ? product.customizations.fabrics
      : ['Performance Textured Linen', 'Italian Matte Velvet']
  );
  const [newFabric, setNewFabric] = useState('');

  const [seatingConfigs, setSeatingConfigs] = useState<string[]>(
    product?.customizations.seatingConfigs.length
      ? product.customizations.seatingConfigs
      : ['Standard Showroom Size', 'Custom Room Dimension']
  );
  const [newConfig, setNewConfig] = useState('');

  const [cushionFirmness, setCushionFirmness] = useState<string[]>(
    product?.customizations.cushionFirmness.length
      ? product.customizations.cushionFirmness
      : DEFAULT_CUSHION_FIRMNESS.slice(0, 2)
  );
  const [legFinishes, setLegFinishes] = useState<string[]>(
    product?.customizations.legFinishes.length
      ? product.customizations.legFinishes
      : DEFAULT_LEG_FINISHES.slice(0, 2)
  );
  const [allowsCustomDimensions, setAllowsCustomDimensions] = useState(
    product?.customizations.allowsCustomDimensions ?? true
  );

  // Assigned reusable customization groups
  const [assignedGroupMap, setAssignedGroupMap] = useState<Record<string, string[]>>(
    () => {
      const map: Record<string, string[]> = {};
      (product?.assignedCustomizationGroups ?? []).forEach((g) => {
        map[g.id] = g.options.map((o) => o.id);
      });
      return map;
    }
  );

  const [specifications, setSpecifications] = useState<ProductSpecification[]>(
    product?.specifications.length
      ? product.specifications
      : [{ label: 'Suspension', value: 'Heavy-duty Zig-Zag Spring + Elastic Webbing' }]
  );

  // Images
  const [images, setImages] = useState<
    Array<{
      imageUrl: string;
      altText: string;
      angleLabel: string;
      isPrimary: boolean;
    }>
  >(
    product?.images.map((img) => ({
      imageUrl: img.imageUrl,
      altText: img.altText,
      angleLabel: img.angleLabel || 'Showroom View',
      isPrimary: img.isPrimary,
    })) ?? []
  );
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  // Pricing, availability & visibility
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    product?.availability ?? 'in_stock'
  );
  const [visibilityStatus, setVisibilityStatus] = useState<VisibilityStatus>(
    product?.visibilityStatus ?? 'published'
  );
  const [stockCount, setStockCount] = useState<number>(product?.stockCount ?? 1);
  const [price, setPrice] = useState<string>(
    product?.price !== null && product?.price !== undefined ? String(product.price) : ''
  );
  const [originalPrice, setOriginalPrice] = useState<string>(
    product?.originalPrice !== null && product?.originalPrice !== undefined
      ? String(product.originalPrice)
      : ''
  );
  const [discountPercentage, setDiscountPercentage] = useState<string>(
    product?.discountPercentage !== null && product?.discountPercentage !== undefined
      ? String(product.discountPercentage)
      : ''
  );
  const [showPrice, setShowPrice] = useState<boolean>(product?.showPrice ?? false);
  const [isFeatured, setIsFeatured] = useState<boolean>(product?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState<boolean>(
    product?.isNewArrival ?? false
  );
  const [isBestSeller, setIsBestSeller] = useState<boolean>(
    product?.isBestSeller ?? false
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const subcategories = categories.filter((c) => c.parentId === categoryId);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg('Supabase is not configured for storage uploads.');
      return;
    }

    setUploading(true);
    setErrorMsg(null);

    try {
      const uploaded: Array<{
        imageUrl: string;
        altText: string;
        angleLabel: string;
        isPrimary: boolean;
      }> = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = file.name.split('.').pop() || 'jpg';
        const filePath = `${section}/${Date.now()}-${i}-${Math.random()
          .toString(36)
          .slice(2, 7)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, file, { upsert: false });

        if (uploadError) throw new Error(uploadError.message);

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        uploaded.push({
          imageUrl: urlData.publicUrl,
          altText: name || file.name,
          angleLabel: 'Showroom View',
          isPrimary: images.length === 0 && uploaded.length === 0,
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setImages(next);
  };

  const addColorRow = () => {
    setColors((prev) => [
      ...prev,
      {
        id: `col-${Date.now()}-${prev.length}`,
        name: 'Muted Taupe',
        hex: '#A99C8B',
        availability: 'in_stock',
        stockCount: 1,
      },
    ]);
  };

  const toggleGroupAssignment = (group: CustomizationGroup) => {
    setAssignedGroupMap((prev) => {
      const next = { ...prev };
      if (next[group.id]) {
        delete next[group.id];
      } else {
        next[group.id] = group.options.map((o) => o.id);
      }
      return next;
    });
  };

  const toggleGroupOption = (groupId: string, optionId: string) => {
    setAssignedGroupMap((prev) => {
      const current = prev[groupId] ?? [];
      const exists = current.includes(optionId);
      const updated = exists
        ? current.filter((x) => x !== optionId)
        : [...current, optionId];
      return { ...prev, [groupId]: updated };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    const computedSlug = slug.trim() || slugify(`${name}-${productCode}`);
    const assignedGroups = Object.entries(assignedGroupMap).map(
      ([groupId, optionIds], idx) => ({
        groupId,
        optionIds,
        isRequired: false,
        sortOrder: idx,
      })
    );

    const payload = {
      ...(isEditing && product ? { id: product.id } : {}),
      productCode: productCode.trim(),
      slug: computedSlug,
      name: name.trim(),
      categoryId,
      subcategoryId: subcategoryId || null,
      section,
      brand: brand.trim() || 'SHIFA STORES',
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      dimensions: dimensions.trim(),
      lengthCm: lengthCm.trim(),
      widthCm: widthCm.trim(),
      heightCm: heightCm.trim(),
      depthCm: depthCm.trim(),
      weightKg: weightKg.trim(),
      seatingCapacity: seatingCapacity.trim(),
      frameMaterial: frameMaterial.trim(),
      upholsteryMaterial: upholsteryMaterial.trim(),
      foamType: foamType.trim(),
      fabricType: fabricType.trim(),
      finish: finish.trim(),
      warrantyInfo: warrantyInfo.trim(),
      countryOfManufacture: countryOfManufacture.trim(),
      materials: materialsText
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean),
      colors,
      customizations: {
        fabrics,
        seatingConfigs,
        cushionFirmness,
        legFinishes,
        allowsCustomDimensions,
      },
      assignedGroups,
      specifications: specifications.filter(
        (s) => s.label.trim() !== '' && s.value.trim() !== ''
      ),
      price: price.trim() !== '' ? Number(price) : null,
      originalPrice: originalPrice.trim() !== '' ? Number(originalPrice) : null,
      discountPercentage:
        discountPercentage.trim() !== '' ? Number(discountPercentage) : null,
      showPrice,
      availability,
      visibilityStatus,
      stockCount: Number(stockCount) || 0,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isPublished: visibilityStatus === 'published',
      images: images.map((img, idx) => ({
        imageUrl: img.imageUrl,
        altText: img.altText || name,
        angleLabel: img.angleLabel || 'Showroom View',
        isPrimary: idx === 0 ? true : img.isPrimary,
        sortOrder: idx,
      })),
    };

    try {
      const res = await fetch('/api/admin/products', {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || 'Could not save product');
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setErrorMsg('Network error saving product.');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/55 p-4 py-8">
      <div className="w-full max-w-5xl border border-[#DED8CE] bg-[#F7F5F0] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DED8CE] bg-white px-6 py-4">
          <h2 className="font-serif text-2xl text-[#252525]">
            {isEditing ? `Edit ${product?.name}` : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-[#DED8CE] bg-white text-[#252525]"
            aria-label="Close editor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6 p-6">
          {errorMsg && (
            <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          {/* 1. General Info */}
          <div className="border border-[#DED8CE] bg-white p-5">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#626B54] uppercase">
              1. General Product Information
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#252525]">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!isEditing) {
                      setSlug(slugify(`${e.target.value}-${productCode}`));
                    }
                  }}
                  placeholder="e.g. Alora L-Shaped Linen Sofa"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#252525]">
                    Product ID / SKU *
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProductCode(
                        generateProductSku(
                          section === 'sofa'
                            ? 'SOF'
                            : section === 'furniture'
                              ? 'FUR'
                              : 'ELC'
                        )
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] text-[#626B54] hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Auto SKU</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={productCode}
                  onChange={(e) => setProductCode(e.target.value.toUpperCase())}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Department
                </label>
                <select
                  value={section}
                  onChange={(e) => {
                    const nextSec = e.target.value as CategorySection;
                    setSection(nextSec);
                    const first = categories.find(
                      (c) => c.section === nextSec && !c.parentId
                    );
                    if (first) setCategoryId(first.id);
                    setSubcategoryId('');
                  }}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  <option value="sofa">Sofa Collection (Primary)</option>
                  <option value="furniture">Other Furniture</option>
                  <option value="electronics">Electronics</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Category *
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubcategoryId('');
                  }}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  {sectionParentCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Subcategory (Optional)
                </label>
                <select
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {subcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">Brand</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Product Tags (Comma separated)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="l-shaped, velvet, custom"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-[#252525]">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-[#252525]">
                  Full Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 2. Pricing & Visibility */}
          <div className="border border-[#DED8CE] bg-white p-5">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#626B54] uppercase">
              2. Pricing, Availability &amp; Visibility
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Visibility Status
                </label>
                <select
                  value={visibilityStatus}
                  onChange={(e) =>
                    setVisibilityStatus(e.target.value as VisibilityStatus)
                  }
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Availability
                </label>
                <select
                  value={availability}
                  onChange={(e) =>
                    setAvailability(e.target.value as AvailabilityStatus)
                  }
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                >
                  <option value="in_stock">Available / In Stock</option>
                  <option value="made_to_order">Made to Order</option>
                  <option value="out_of_stock">Out of Stock</option>
                  <option value="temporarily_unavailable">Temporarily Unavailable</option>
                  <option value="discontinued">Discontinued</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Total Showroom Units
                </label>
                <input
                  type="number"
                  min={0}
                  value={stockCount}
                  onChange={(e) => setStockCount(Number(e.target.value))}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#252525]">
                  <input
                    type="checkbox"
                    checked={showPrice}
                    onChange={(e) => setShowPrice(e.target.checked)}
                    className="h-4 w-4 accent-[#626B54]"
                  />
                  <span>Show Price (unchecked = Price on Request)</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Display Price (₹ INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Original Price (₹ INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  value={discountPercentage}
                  onChange={(e) => setDiscountPercentage(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 3. Specifications */}
          <div className="border border-[#DED8CE] bg-white p-5">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#626B54] uppercase">
              3. Dimensions &amp; Technical Specifications
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#252525]">
                  Summary Dimensions *
                </label>
                <input
                  type="text"
                  required
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="285 cm (W) × 175 cm (D) × 78 cm (H)"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Seating Capacity
                </label>
                <input
                  type="text"
                  value={seatingCapacity}
                  onChange={(e) => setSeatingCapacity(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Weight</label>
                <input
                  type="text"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 85 kg"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">Length</label>
                <input
                  type="text"
                  value={lengthCm}
                  onChange={(e) => setLengthCm(e.target.value)}
                  placeholder="285 cm"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Width</label>
                <input
                  type="text"
                  value={widthCm}
                  onChange={(e) => setWidthCm(e.target.value)}
                  placeholder="175 cm"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Height</label>
                <input
                  type="text"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="78 cm"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Depth</label>
                <input
                  type="text"
                  value={depthCm}
                  onChange={(e) => setDepthCm(e.target.value)}
                  placeholder="95 cm"
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Frame Material
                </label>
                <input
                  type="text"
                  value={frameMaterial}
                  onChange={(e) => setFrameMaterial(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Upholstery Material
                </label>
                <input
                  type="text"
                  value={upholsteryMaterial}
                  onChange={(e) => setUpholsteryMaterial(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Foam Type
                </label>
                <input
                  type="text"
                  value={foamType}
                  onChange={(e) => setFoamType(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Fabric Type
                </label>
                <input
                  type="text"
                  value={fabricType}
                  onChange={(e) => setFabricType(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Finish</label>
                <input
                  type="text"
                  value={finish}
                  onChange={(e) => setFinish(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Warranty</label>
                <input
                  type="text"
                  value={warrantyInfo}
                  onChange={(e) => setWarrantyInfo(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Origin</label>
                <input
                  type="text"
                  value={countryOfManufacture}
                  onChange={(e) => setCountryOfManufacture(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Materials (Comma list)
                </label>
                <input
                  type="text"
                  value={materialsText}
                  onChange={(e) => setMaterialsText(e.target.value)}
                  className="mt-1 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="mt-4 border-t border-[#EDE8DF] pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#252525]">
                  Dynamic Custom Attributes (Key / Value)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSpecifications((p) => [...p, { label: '', value: '' }])
                  }
                  className="text-xs font-medium text-[#626B54] underline"
                >
                  + Add Custom Attribute
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {specifications.map((spec, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={spec.label}
                      onChange={(e) => {
                        const next = [...specifications];
                        next[idx] = { ...spec, label: e.target.value };
                        setSpecifications(next);
                      }}
                      placeholder="Attribute Name"
                      className="w-1/3 border border-[#DED8CE] bg-[#F7F5F0] px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) => {
                        const next = [...specifications];
                        next[idx] = { ...spec, value: e.target.value };
                        setSpecifications(next);
                      }}
                      placeholder="Value"
                      className="flex-1 border border-[#DED8CE] bg-[#F7F5F0] px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSpecifications((p) => p.filter((_, i) => i !== idx))
                      }
                      className="px-2 text-xs text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Colour Preferences & Per-Colour Stock */}
          <div className="border border-[#DED8CE] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-[0.14em] text-[#626B54] uppercase">
                4. Colour Preferences &amp; Per-Colour Stock
              </h3>
              <button
                type="button"
                onClick={addColorRow}
                className="inline-flex items-center gap-1 border border-[#252525] px-2.5 py-1 text-xs font-medium text-[#252525]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Colour</span>
              </button>
            </div>
            <div className="mt-3 space-y-3">
              {colors.map((color, idx) => (
                <div
                  key={color.id}
                  className="grid grid-cols-1 items-center gap-2 border border-[#EDE8DF] bg-[#F7F5F0] p-3 sm:grid-cols-12"
                >
                  <div className="flex items-center gap-2 sm:col-span-4">
                    <input
                      type="color"
                      value={color.hex}
                      onChange={(e) => {
                        const next = [...colors];
                        next[idx] = { ...color, hex: e.target.value };
                        setColors(next);
                      }}
                      className="h-8 w-10 cursor-pointer border border-[#DED8CE] bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={color.name}
                      onChange={(e) => {
                        const next = [...colors];
                        next[idx] = { ...color, name: e.target.value };
                        setColors(next);
                      }}
                      placeholder="Colour Name"
                      className="w-full border border-[#DED8CE] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <select
                      value={color.availability}
                      onChange={(e) => {
                        const next = [...colors];
                        next[idx] = {
                          ...color,
                          availability: e.target.value as AvailabilityStatus,
                        };
                        setColors(next);
                      }}
                      className="w-full border border-[#DED8CE] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="made_to_order">Made to Order</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      min={0}
                      value={color.stockCount}
                      onChange={(e) => {
                        const next = [...colors];
                        next[idx] = { ...color, stockCount: Number(e.target.value) };
                        setColors(next);
                      }}
                      className="w-full border border-[#DED8CE] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    {colors.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setColors((prev) => prev.filter((c) => c.id !== color.id))
                        }
                        className="text-[#73695C] hover:text-red-700"
                        aria-label="Remove colour"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Customizations & Reusable Customization Groups */}
          <div className="border border-[#DED8CE] bg-white p-5">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#626B54] uppercase">
              5. Sofa Customization Options &amp; Assigned Groups
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <span className="block text-xs font-medium text-[#252525]">
                  Available Fabrics / Upholstery
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Array.from(new Set([...DEFAULT_FABRIC_OPTIONS, ...fabrics])).map(
                    (fab) => {
                      const active = fabrics.includes(fab);
                      return (
                        <button
                          key={fab}
                          type="button"
                          onClick={() =>
                            setFabrics((prev) =>
                              active ? prev.filter((x) => x !== fab) : [...prev, fab]
                            )
                          }
                          className={`border px-2.5 py-1 text-xs ${
                            active
                              ? 'border-[#626B54] bg-[#626B54] text-white'
                              : 'border-[#DED8CE] bg-[#F7F5F0] text-[#4F4D49]'
                          }`}
                        >
                          {fab}
                        </button>
                      );
                    }
                  )}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newFabric}
                    onChange={(e) => setNewFabric(e.target.value)}
                    placeholder="Add custom fabric..."
                    className="flex-1 border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newFabric.trim()) {
                        setFabrics((p) => Array.from(new Set([...p, newFabric.trim()])));
                        setNewFabric('');
                      }
                    }}
                    className="border border-[#252525] px-3 py-1.5 text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#252525]">
                  Seating / Layout Configurations
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {seatingConfigs.map((cfg) => (
                    <span
                      key={cfg}
                      className="inline-flex items-center gap-1.5 border border-[#DED8CE] bg-[#F7F5F0] px-2.5 py-1 text-xs"
                    >
                      <span>{cfg}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSeatingConfigs((p) => p.filter((x) => x !== cfg))
                        }
                        className="text-[#73695C] hover:text-red-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newConfig}
                    onChange={(e) => setNewConfig(e.target.value)}
                    placeholder="e.g. Left-Hand Chaise (285 cm)"
                    className="flex-1 border border-[#DED8CE] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newConfig.trim()) {
                        setSeatingConfigs((p) =>
                          Array.from(new Set([...p, newConfig.trim()]))
                        );
                        setNewConfig('');
                      }
                    }}
                    className="border border-[#252525] px-3 py-1.5 text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="block text-xs font-medium text-[#252525]">
                    Cushion Firmness
                  </span>
                  <div className="mt-2 space-y-1">
                    {DEFAULT_CUSHION_FIRMNESS.map((opt) => (
                      <label key={opt} className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={cushionFirmness.includes(opt)}
                          onChange={() =>
                            setCushionFirmness((p) =>
                              p.includes(opt)
                                ? p.filter((x) => x !== opt)
                                : [...p, opt]
                            )
                          }
                          className="accent-[#626B54]"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-xs font-medium text-[#252525]">
                    Leg Finishes
                  </span>
                  <div className="mt-2 space-y-1">
                    {DEFAULT_LEG_FINISHES.map((opt) => (
                      <label key={opt} className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={legFinishes.includes(opt)}
                          onChange={() =>
                            setLegFinishes((p) =>
                              p.includes(opt)
                                ? p.filter((x) => x !== opt)
                                : [...p, opt]
                            )
                          }
                          className="accent-[#626B54]"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {customizationGroups.length > 0 && (
                <div className="border-t border-[#EDE8DF] pt-4">
                  <span className="block text-xs font-medium text-[#252525]">
                    Assign Reusable Customization Groups
                  </span>
                  <div className="mt-2 space-y-2">
                    {customizationGroups.map((grp) => {
                      const assigned = Boolean(assignedGroupMap[grp.id]);
                      return (
                        <div
                          key={grp.id}
                          className="border border-[#EDE8DF] bg-[#F7F5F0] p-3"
                        >
                          <label className="flex items-center gap-2 text-xs font-semibold text-[#252525]">
                            <input
                              type="checkbox"
                              checked={assigned}
                              onChange={() => toggleGroupAssignment(grp)}
                              className="accent-[#626B54]"
                            />
                            <span>{grp.name}</span>
                          </label>
                          {assigned && grp.options.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2 pl-5">
                              {grp.options.map((opt) => (
                                <label
                                  key={opt.id}
                                  className="inline-flex items-center gap-1.5 border border-[#DED8CE] bg-white px-2 py-1 text-[11px]"
                                >
                                  <input
                                    type="checkbox"
                                    checked={(assignedGroupMap[grp.id] ?? []).includes(
                                      opt.id
                                    )}
                                    onChange={() =>
                                      toggleGroupOption(grp.id, opt.id)
                                    }
                                    className="accent-[#626B54]"
                                  />
                                  <span>{opt.optionName}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#252525]">
                <input
                  type="checkbox"
                  checked={allowsCustomDimensions}
                  onChange={(e) => setAllowsCustomDimensions(e.target.checked)}
                  className="h-4 w-4 accent-[#626B54]"
                />
                <span>Allow customers to enter custom room dimensions on product page</span>
              </label>
            </div>
          </div>

          {/* 6. Product Photography */}
          <div className="border border-[#DED8CE] bg-white p-5">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#626B54] uppercase">
              6. Product Photography (Multiple Angles &amp; Ordering)
            </h3>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 bg-[#252525] px-4 py-2 text-xs font-medium text-white uppercase">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUploadFiles}
                  className="hidden"
                />
              </label>

              <div className="flex flex-1 gap-2">
                <input
                  type="url"
                  value={manualImageUrl}
                  onChange={(e) => setManualImageUrl(e.target.value)}
                  placeholder="Or paste image URL (/images/sofas/... or https://...)"
                  className="flex-1 border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (manualImageUrl.trim()) {
                      setImages((prev) => [
                        ...prev,
                        {
                          imageUrl: manualImageUrl.trim(),
                          altText: name || 'Sofa photograph',
                          angleLabel: 'Showroom View',
                          isPrimary: prev.length === 0,
                        },
                      ]);
                      setManualImageUrl('');
                    }
                  }}
                  className="border border-[#252525] px-3 py-2 text-xs font-medium"
                >
                  Add URL
                </button>
              </div>
            </div>

            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img.imageUrl}-${idx}`}
                    className="border border-[#DED8CE] p-2"
                  >
                    <div className="relative aspect-[4/3] bg-[#EDE8DF]">
                      <Image
                        src={img.imageUrl}
                        alt={img.altText || 'Product photo'}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={img.angleLabel}
                      onChange={(e) => {
                        const next = [...images];
                        next[idx] = { ...img, angleLabel: e.target.value };
                        setImages(next);
                      }}
                      placeholder="Angle / Lifestyle description"
                      className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-2 py-1 text-[11px]"
                    />
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          className="border border-[#DED8CE] p-1"
                          title="Move left"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          className="border border-[#DED8CE] p-1"
                          title="Move right"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) =>
                              prev.map((item, i) => ({
                                ...item,
                                isPrimary: i === idx,
                              }))
                            )
                          }
                          className={
                            img.isPrimary
                              ? 'ml-1 font-semibold text-[#626B54]'
                              : 'ml-1 text-[#73695C]'
                          }
                        >
                          {img.isPrimary ? 'Primary' : 'Set Primary'}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 7. Flags & Save */}
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#DED8CE] bg-white p-5">
            <div className="flex flex-wrap gap-5 text-xs font-medium text-[#252525]">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#626B54]"
                />
                <span>Featured on Home</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="h-4 w-4 accent-[#626B54]"
                />
                <span>Best Seller</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="h-4 w-4 accent-[#626B54]"
                />
                <span>New Arrival</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="border border-[#DED8CE] px-5 py-2.5 text-xs font-medium tracking-[0.08em] uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#626B54] px-6 py-2.5 text-xs font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#4E5642] disabled:opacity-60"
              >
                {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
