'use client';

import React, { useMemo, useState } from 'react';
import { Filter, MessageCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product, SofaFilterState } from '@/types/showroom';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';
import { ProductCard } from './ProductCard';

interface SofaCatalogClientProps {
  initialProducts: Product[];
  categories: Category[];
  initialCategorySlug?: string;
  initialSearch?: string;
  isUsingDemoData: boolean;
}

export function SofaCatalogClient({
  initialProducts,
  categories,
  initialCategorySlug = 'all',
  initialSearch = '',
  isUsingDemoData,
}: SofaCatalogClientProps) {
  const { settings } = useShowroom();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<SofaFilterState>({
    search: initialSearch,
    categorySlug: initialCategorySlug || 'all',
    subcategorySlug: 'all',
    seatingCapacity: 'all',
    material: 'all',
    upholstery: 'all',
    brand: 'all',
    color: 'all',
    availability: 'all',
    priceRange: 'all',
    sortBy: 'featured',
  });

  const parentCategories = useMemo(
    () => categories.filter((c) => !c.parentId),
    [categories]
  );

  const activeParentCategory = useMemo(
    () => parentCategories.find((c) => c.slug === filters.categorySlug),
    [parentCategories, filters.categorySlug]
  );

  const childSubcategories = useMemo(() => {
    if (!activeParentCategory) return [];
    return categories.filter((c) => c.parentId === activeParentCategory.id);
  }, [categories, activeParentCategory]);

  const seatingOptions = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.seatingCapacity) set.add(p.seatingCapacity);
    });
    return Array.from(set);
  }, [initialProducts]);

  const materialOptions = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      p.materials.forEach((m) => set.add(m));
      if (p.frameMaterial) set.add(p.frameMaterial);
    });
    return Array.from(set).sort();
  }, [initialProducts]);

  const upholsteryOptions = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.upholsteryMaterial) set.add(p.upholsteryMaterial);
      p.customizations.fabrics.forEach((f) => set.add(f));
    });
    return Array.from(set).sort();
  }, [initialProducts]);

  const brandOptions = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [initialProducts]);

  const colorOptions = useMemo(() => {
    const map = new Map<string, string>();
    initialProducts.forEach((p) => {
      p.colors.forEach((c) => {
        if (!map.has(c.name)) {
          map.set(c.name, c.hex);
        }
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    const list = initialProducts.filter((product) => {
      if (q) {
        const haystack = [
          product.name,
          product.productCode,
          product.shortDescription,
          product.description,
          product.categoryName ?? '',
          product.brand ?? '',
          ...product.tags,
          ...product.materials,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (filters.categorySlug !== 'all') {
        const catMatch =
          product.categorySlug === filters.categorySlug ||
          categories.find((c) => c.slug === filters.categorySlug)?.id ===
            product.categoryId;
        if (!catMatch) return false;
      }

      if (filters.subcategorySlug !== 'all') {
        const subCat = categories.find((c) => c.slug === filters.subcategorySlug);
        if (subCat && product.subcategoryId !== subCat.id) return false;
      }

      if (
        filters.seatingCapacity !== 'all' &&
        product.seatingCapacity !== filters.seatingCapacity
      ) {
        return false;
      }

      if (filters.material !== 'all') {
        const hasMat =
          product.materials.includes(filters.material) ||
          product.frameMaterial === filters.material;
        if (!hasMat) return false;
      }

      if (filters.upholstery !== 'all') {
        const hasUph =
          product.upholsteryMaterial === filters.upholstery ||
          product.customizations.fabrics.includes(filters.upholstery);
        if (!hasUph) return false;
      }

      if (filters.brand !== 'all' && product.brand !== filters.brand) {
        return false;
      }

      if (filters.color !== 'all') {
        const hasColor = product.colors.some((c) => c.name === filters.color);
        if (!hasColor) return false;
      }

      if (filters.availability !== 'all') {
        const normalizedTarget =
          filters.availability === 'in_stock'
            ? ['in_stock', 'available']
            : [filters.availability];
        const matchesProductOrColor =
          normalizedTarget.includes(product.availability) ||
          product.colors.some((c) => normalizedTarget.includes(c.availability));
        if (!matchesProductOrColor) return false;
      }

      if (filters.priceRange !== 'all') {
        if (filters.priceRange === 'quote_only') {
          if (product.showPrice && product.price !== null) return false;
        } else if (!product.showPrice || product.price === null) {
          return false;
        } else if (filters.priceRange === 'under_45k' && product.price >= 45000) {
          return false;
        } else if (
          filters.priceRange === '45k_85k' &&
          (product.price < 45000 || product.price > 85000)
        ) {
          return false;
        } else if (filters.priceRange === 'above_85k' && product.price <= 85000) {
          return false;
        }
      }

      return true;
    });

    return list.sort((a, b) => {
      switch (filters.sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'best_selling':
          return Number(b.isBestSeller) - Number(a.isBestSeller);
        case 'price_asc':
          return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
        case 'price_desc':
          return (b.price ?? -1) - (a.price ?? -1);
        case 'featured':
        default:
          return Number(b.isFeatured) - Number(a.isFeatured);
      }
    });
  }, [initialProducts, categories, filters]);

  const resetFilters = () => {
    setFilters({
      search: '',
      categorySlug: 'all',
      subcategorySlug: 'all',
      seatingCapacity: 'all',
      material: 'all',
      upholstery: 'all',
      brand: 'all',
      color: 'all',
      availability: 'all',
      priceRange: 'all',
      sortBy: 'featured',
    });
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.categorySlug !== 'all' ||
    filters.subcategorySlug !== 'all' ||
    filters.seatingCapacity !== 'all' ||
    filters.material !== 'all' ||
    filters.upholstery !== 'all' ||
    filters.brand !== 'all' ||
    filters.color !== 'all' ||
    filters.availability !== 'all' ||
    filters.priceRange !== 'all';

  return (
    <div className="bg-[#F7F5F0]">
      <section className="border-b border-[#DED8CE] bg-[#EDE8DF]/55 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
            {settings.showroomName} · Primary Showroom Collection
          </p>
          <div className="mt-2 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-serif text-4xl text-[#252525] sm:text-5xl">
                {activeParentCategory ? activeParentCategory.name : 'Sofa Collection'}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4F4D49]">
                {activeParentCategory
                  ? activeParentCategory.description
                  : 'Explore all 10 signature sofa silhouettes. Filter by seating capacity, upholstery, material, colour preference, brand, and showroom availability.'}
              </p>
              {isUsingDemoData && (
                <p className="mt-2 text-xs text-[#73695C]">
                  Displaying demonstration showcase models. Live showroom inventory and prices
                  are managed from the Admin Dashboard.
                </p>
              )}
            </div>

            <div className="w-full lg:max-w-sm">
              <label htmlFor="sofa-search" className="sr-only">
                Search sofas by name, description, or product ID
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#73695C]" />
                <input
                  id="sofa-search"
                  type="search"
                  value={filters.search}
                  onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                  placeholder="Search sofa name, fabric, or ID (e.g. SOF-102)..."
                  className="w-full border border-[#DED8CE] bg-white py-3 pr-4 pl-10 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setFilters((f) => ({ ...f, categorySlug: 'all', subcategorySlug: 'all' }))
              }
              className={`border px-3.5 py-2 text-xs font-medium tracking-[0.06em] uppercase transition-colors ${
                filters.categorySlug === 'all'
                  ? 'border-[#252525] bg-[#252525] text-white'
                  : 'border-[#DED8CE] bg-white text-[#252525] hover:border-[#252525]'
              }`}
            >
              All Sofas ({initialProducts.length})
            </button>
            {parentCategories.map((cat) => {
              const active = filters.categorySlug === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      categorySlug: cat.slug,
                      subcategorySlug: 'all',
                    }))
                  }
                  className={`border px-3.5 py-2 text-xs font-medium tracking-[0.06em] uppercase transition-colors ${
                    active
                      ? 'border-[#626B54] bg-[#626B54] text-white'
                      : 'border-[#DED8CE] bg-white text-[#4F4D49] hover:border-[#252525] hover:text-[#252525]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {childSubcategories.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium tracking-[0.12em] text-[#73695C] uppercase">
                Subcategories:
              </span>
              {childSubcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      subcategorySlug:
                        f.subcategorySlug === sub.slug ? 'all' : sub.slug,
                    }))
                  }
                  className={`border px-3 py-1 text-xs ${
                    filters.subcategorySlug === sub.slug
                      ? 'border-[#252525] bg-[#252525] text-white'
                      : 'border-[#DED8CE] bg-white text-[#4F4D49]'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#DED8CE] pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 border border-[#DED8CE] bg-white px-4 py-2 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
              </button>
              <p className="text-sm text-[#4F4D49]">
                Showing <strong className="text-[#252525]">{filteredProducts.length}</strong>{' '}
                {filteredProducts.length === 1 ? 'model' : 'models'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs text-[#626B54] underline underline-offset-4 hover:text-[#252525]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset filters</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sofa-sort"
                className="text-xs font-medium tracking-[0.08em] text-[#73695C] uppercase"
              >
                Sort:
              </label>
              <select
                id="sofa-sort"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as SofaFilterState['sortBy'],
                  }))
                }
                className="border border-[#DED8CE] bg-white px-3 py-2 text-xs font-medium text-[#252525] outline-none focus:border-[#626B54]"
              >
                <option value="featured">Showroom Featured</option>
                <option value="best_selling">Best Sellers</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <aside
              className={`space-y-6 lg:col-span-3 ${
                mobileFiltersOpen ? 'block' : 'hidden lg:block'
              }`}
              aria-label="Sofa catalogue filters"
            >
              <div className="border border-[#DED8CE] bg-white p-5">
                <div className="flex items-center gap-2 border-b border-[#EDE8DF] pb-3">
                  <Filter className="h-4 w-4 text-[#626B54]" />
                  <h2 className="text-xs font-semibold tracking-[0.14em] text-[#252525] uppercase">
                    Refine Sofas
                  </h2>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="filter-seating"
                    className="block text-xs font-semibold tracking-[0.1em] text-[#73695C] uppercase"
                  >
                    Seating Capacity
                  </label>
                  <select
                    id="filter-seating"
                    value={filters.seatingCapacity}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, seatingCapacity: e.target.value }))
                    }
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    <option value="all">All Capacities</option>
                    {seatingOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="filter-upholstery"
                    className="block text-xs font-semibold tracking-[0.1em] text-[#73695C] uppercase"
                  >
                    Upholstery
                  </label>
                  <select
                    id="filter-upholstery"
                    value={filters.upholstery}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, upholstery: e.target.value }))
                    }
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    <option value="all">All Upholstery</option>
                    {upholsteryOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="filter-material"
                    className="block text-xs font-semibold tracking-[0.1em] text-[#73695C] uppercase"
                  >
                    Frame &amp; Material
                  </label>
                  <select
                    id="filter-material"
                    value={filters.material}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, material: e.target.value }))
                    }
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    <option value="all">All Materials</option>
                    {materialOptions.map((mat) => (
                      <option key={mat} value={mat}>
                        {mat}
                      </option>
                    ))}
                  </select>
                </div>

                {brandOptions.length > 1 && (
                  <div className="mt-5">
                    <label
                      htmlFor="filter-brand"
                      className="block text-xs font-semibold tracking-[0.1em] text-[#73695C] uppercase"
                    >
                      Brand / Line
                    </label>
                    <select
                      id="filter-brand"
                      value={filters.brand}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, brand: e.target.value }))
                      }
                      className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                    >
                      <option value="all">All Brands</option>
                      {brandOptions.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="mt-5">
                  <label
                    htmlFor="filter-availability"
                    className="block text-xs font-semibold tracking-[0.1em] text-[#73695C] uppercase"
                  >
                    Showroom Availability
                  </label>
                  <select
                    id="filter-availability"
                    value={filters.availability}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, availability: e.target.value }))
                    }
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="in_stock">Available in Stock</option>
                    <option value="made_to_order">Custom Made to Order</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="filter-price"
                    className="block text-xs font-semibold tracking-[0.1em] text-[#73695C] uppercase"
                  >
                    Price Display / Budget
                  </label>
                  <select
                    id="filter-price"
                    value={filters.priceRange}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, priceRange: e.target.value }))
                    }
                    className="mt-2 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3 py-2 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                  >
                    <option value="all">All Models</option>
                    <option value="quote_only">Price on Request</option>
                    <option value="under_45k">Under ₹45,000</option>
                    <option value="45k_85k">₹45,000 – ₹85,000</option>
                    <option value="above_85k">Above ₹85,000</option>
                  </select>
                </div>

                <div className="mt-5">
                  <span className="block text-xs font-semibold tracking-[0.1em] text-[#73695C] uppercase">
                    Colour Preference
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setFilters((f) => ({ ...f, color: 'all' }))}
                      className={`border px-2.5 py-1 text-xs ${
                        filters.color === 'all'
                          ? 'border-[#252525] bg-[#252525] text-white'
                          : 'border-[#DED8CE] bg-[#F7F5F0] text-[#4F4D49]'
                      }`}
                    >
                      Any
                    </button>
                    {colorOptions.map((c) => {
                      const active = filters.color === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() =>
                            setFilters((f) => ({
                              ...f,
                              color: active ? 'all' : c.name,
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 border px-2 py-1 text-xs ${
                            active
                              ? 'border-[#252525] bg-[#EDE8DF] font-medium text-[#252525]'
                              : 'border-[#DED8CE] bg-white text-[#4F4D49]'
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="border border-[#DED8CE] bg-[#252525] p-5 text-[#EDE8DF]">
                <p className="text-[10px] font-medium tracking-[0.16em] text-[#A99C8B] uppercase">
                  Custom Tailoring
                </p>
                <h3 className="mt-2 font-serif text-2xl text-white">
                  Need Custom Dimensions?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#D4CDC1]">
                  Send your living room measurements on WhatsApp. We build bespoke L-shaped,
                  U-shaped, and 3-seater sofas to fit your exact wall space.
                </p>
                <a
                  href={buildGeneralWhatsAppUrl(
                    `Hello ${settings.showroomName}, I need a custom-sized sofa quote for my living room.`,
                    settings
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#626B54] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-white uppercase hover:bg-[#4E5642]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp Custom Request</span>
                </a>
              </div>
            </aside>

            <div className="lg:col-span-9">
              {filteredProducts.length === 0 ? (
                <div className="border border-[#DED8CE] bg-white p-10 text-center">
                  <h2 className="font-serif text-2xl text-[#252525]">
                    No sofas match those exact filters
                  </h2>
                  <p className="mt-2 text-sm text-[#4F4D49]">
                    We can still craft or source the exact sofa size, fabric, and colour you
                    need at our Medavakkam showroom.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="border border-[#252525] px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
                    >
                      Clear All Filters
                    </button>
                    <a
                      href={buildGeneralWhatsAppUrl(undefined, settings)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#626B54] px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-white uppercase"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Ask Showroom on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
