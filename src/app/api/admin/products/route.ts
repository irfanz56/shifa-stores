import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/supabase/admin-auth';
import { colorPreferenceSchema, productInputSchema } from '@/lib/validation';
import { generateProductSku } from '@/lib/format';

const quickPatchSchema = z.object({
  id: z.string().uuid(),
  mode: z.literal('quick'),
  stockCount: z.coerce.number().int().min(0).max(9999).optional(),
  availability: z
    .enum([
      'available',
      'in_stock',
      'out_of_stock',
      'made_to_order',
      'discontinued',
      'temporarily_unavailable',
    ])
    .optional(),
  visibilityStatus: z.enum(['published', 'draft', 'archived']).optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  showPrice: z.boolean().optional(),
  colors: z.array(colorPreferenceSchema).optional(),
});

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();

    // Duplicate an existing product cleanly
    if (body?.mode === 'duplicate' && body?.sourceId) {
      const { data: source, error: srcErr } = await session.supabase
        .from('products')
        .select('*, product_images(*), product_customizations(*)')
        .eq('id', body.sourceId)
        .single();

      if (srcErr || !source) {
        return NextResponse.json({ ok: false, error: 'Source product not found' }, { status: 404 });
      }

      const newSku = generateProductSku(source.section === 'sofa' ? 'SOF' : 'PRD');
      const newSlug = `${source.slug}-copy-${Date.now().toString().slice(-4)}`;

      const { data: dup, error: dupErr } = await session.supabase
        .from('products')
        .insert({
          product_code: newSku,
          slug: newSlug,
          name: `${source.name} (Copy)`,
          category_id: source.category_id,
          subcategory_id: source.subcategory_id,
          section: source.section,
          brand: source.brand,
          tags: source.tags,
          short_description: source.short_description,
          description: source.description,
          dimensions: source.dimensions,
          length_cm: source.length_cm,
          width_cm: source.width_cm,
          height_cm: source.height_cm,
          depth_cm: source.depth_cm,
          weight_kg: source.weight_kg,
          seating_capacity: source.seating_capacity,
          frame_material: source.frame_material,
          upholstery_material: source.upholstery_material,
          foam_type: source.foam_type,
          fabric_type: source.fabric_type,
          finish: source.finish,
          warranty_info: source.warranty_info,
          country_of_manufacture: source.country_of_manufacture,
          materials: source.materials,
          colors: source.colors,
          customizations: source.customizations,
          specifications: source.specifications,
          price: source.price,
          original_price: source.original_price,
          discount_percentage: source.discount_percentage,
          show_price: source.show_price,
          availability: source.availability,
          visibility_status: 'draft',
          stock_count: source.stock_count,
          is_featured: false,
          is_new_arrival: false,
          is_best_seller: false,
          is_published: false,
          is_demo: false,
        })
        .select('id')
        .single();

      if (dupErr || !dup) {
        return NextResponse.json(
          { ok: false, error: dupErr?.message || 'Duplicate failed' },
          { status: 400 }
        );
      }

      const imgs = (source.product_images ?? []) as Array<{
        image_url: string;
        alt_text: string;
        angle_label?: string;
        is_primary: boolean;
        sort_order: number;
      }>;
      if (imgs.length > 0) {
        await session.supabase.from('product_images').insert(
          imgs.map((img) => ({
            product_id: dup.id,
            image_url: img.image_url,
            alt_text: img.alt_text,
            angle_label: img.angle_label || 'Showroom View',
            is_primary: img.is_primary,
            sort_order: img.sort_order,
          }))
        );
      }

      return NextResponse.json({ ok: true, id: dup.id });
    }

    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid product data' },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const isPub = p.visibilityStatus === 'published' && p.isPublished;

    const { data: created, error: insertError } = await session.supabase
      .from('products')
      .insert({
        product_code: p.productCode,
        slug: p.slug,
        name: p.name,
        category_id: p.categoryId,
        subcategory_id: p.subcategoryId || null,
        section: p.section,
        brand: p.brand,
        tags: p.tags,
        short_description: p.shortDescription,
        description: p.description,
        dimensions: p.dimensions,
        length_cm: p.lengthCm,
        width_cm: p.widthCm,
        height_cm: p.heightCm,
        depth_cm: p.depthCm,
        weight_kg: p.weightKg,
        seating_capacity: p.seatingCapacity,
        frame_material: p.frameMaterial,
        upholstery_material: p.upholsteryMaterial,
        foam_type: p.foamType,
        fabric_type: p.fabricType,
        finish: p.finish,
        warranty_info: p.warrantyInfo,
        country_of_manufacture: p.countryOfManufacture,
        materials: p.materials,
        colors: p.colors,
        customizations: p.customizations,
        specifications: p.specifications,
        price: p.price,
        original_price: p.originalPrice,
        discount_percentage: p.discountPercentage,
        show_price: p.showPrice,
        availability: p.availability,
        visibility_status: p.visibilityStatus,
        stock_count: p.stockCount,
        is_featured: p.isFeatured,
        is_new_arrival: p.isNewArrival,
        is_best_seller: p.isBestSeller,
        is_published: isPub,
        is_demo: false,
      })
      .select('id')
      .single();

    if (insertError || !created) {
      return NextResponse.json(
        { ok: false, error: insertError?.message || 'Failed to create product' },
        { status: 400 }
      );
    }

    if (p.images.length > 0) {
      await session.supabase.from('product_images').insert(
        p.images.map((img, idx) => ({
          product_id: created.id,
          image_url: img.imageUrl,
          alt_text: img.altText || p.name,
          angle_label: img.angleLabel || 'Showroom View',
          is_primary: idx === 0 ? true : img.isPrimary,
          sort_order: idx,
        }))
      );
    }

    if (p.assignedGroups.length > 0) {
      await session.supabase.from('product_customizations').insert(
        p.assignedGroups.map((g, idx) => ({
          product_id: created.id,
          group_id: g.groupId,
          option_ids: g.optionIds,
          is_required: g.isRequired,
          sort_order: idx,
        }))
      );
    }

    return NextResponse.json({ ok: true, id: created.id });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request' }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();

    if (body?.mode === 'quick') {
      const parsedQuick = quickPatchSchema.safeParse(body);
      if (!parsedQuick.success) {
        return NextResponse.json(
          { ok: false, error: parsedQuick.error.issues[0]?.message || 'Invalid update' },
          { status: 400 }
        );
      }
      const q = parsedQuick.data;
      const updatePayload: Record<string, unknown> = {};
      if (q.stockCount !== undefined) updatePayload.stock_count = q.stockCount;
      if (q.availability !== undefined) updatePayload.availability = q.availability;
      if (q.visibilityStatus !== undefined) {
        updatePayload.visibility_status = q.visibilityStatus;
        updatePayload.is_published = q.visibilityStatus === 'published';
      }
      if (q.isFeatured !== undefined) updatePayload.is_featured = q.isFeatured;
      if (q.isNewArrival !== undefined) updatePayload.is_new_arrival = q.isNewArrival;
      if (q.isBestSeller !== undefined) updatePayload.is_best_seller = q.isBestSeller;
      if (q.isPublished !== undefined) {
        updatePayload.is_published = q.isPublished;
        updatePayload.visibility_status = q.isPublished ? 'published' : 'draft';
      }
      if (q.showPrice !== undefined) updatePayload.show_price = q.showPrice;
      if (q.colors !== undefined) updatePayload.colors = q.colors;

      const { error } = await session.supabase
        .from('products')
        .update(updatePayload)
        .eq('id', q.id);

      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    const idCheck = z.object({ id: z.string().uuid() }).safeParse(body);
    if (!idCheck.success) {
      return NextResponse.json({ ok: false, error: 'Product UUID is required' }, { status: 400 });
    }

    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid product update' },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const isPub = p.visibilityStatus === 'published' && p.isPublished;

    const { error: updateError } = await session.supabase
      .from('products')
      .update({
        product_code: p.productCode,
        slug: p.slug,
        name: p.name,
        category_id: p.categoryId,
        subcategory_id: p.subcategoryId || null,
        section: p.section,
        brand: p.brand,
        tags: p.tags,
        short_description: p.shortDescription,
        description: p.description,
        dimensions: p.dimensions,
        length_cm: p.lengthCm,
        width_cm: p.widthCm,
        height_cm: p.heightCm,
        depth_cm: p.depthCm,
        weight_kg: p.weightKg,
        seating_capacity: p.seatingCapacity,
        frame_material: p.frameMaterial,
        upholstery_material: p.upholsteryMaterial,
        foam_type: p.foamType,
        fabric_type: p.fabricType,
        finish: p.finish,
        warranty_info: p.warrantyInfo,
        country_of_manufacture: p.countryOfManufacture,
        materials: p.materials,
        colors: p.colors,
        customizations: p.customizations,
        specifications: p.specifications,
        price: p.price,
        original_price: p.originalPrice,
        discount_percentage: p.discountPercentage,
        show_price: p.showPrice,
        availability: p.availability,
        visibility_status: p.visibilityStatus,
        stock_count: p.stockCount,
        is_featured: p.isFeatured,
        is_new_arrival: p.isNewArrival,
        is_best_seller: p.isBestSeller,
        is_published: isPub,
      })
      .eq('id', idCheck.data.id);

    if (updateError) {
      return NextResponse.json({ ok: false, error: updateError.message }, { status: 400 });
    }

    await session.supabase.from('product_images').delete().eq('product_id', idCheck.data.id);
    if (p.images.length > 0) {
      await session.supabase.from('product_images').insert(
        p.images.map((img, idx) => ({
          product_id: idCheck.data.id,
          image_url: img.imageUrl,
          alt_text: img.altText || p.name,
          angle_label: img.angleLabel || 'Showroom View',
          is_primary: idx === 0 ? true : img.isPrimary,
          sort_order: idx,
        }))
      );
    }

    await session.supabase
      .from('product_customizations')
      .delete()
      .eq('product_id', idCheck.data.id);
    if (p.assignedGroups.length > 0) {
      await session.supabase.from('product_customizations').insert(
        p.assignedGroups.map((g, idx) => ({
          product_id: idCheck.data.id,
          group_id: g.groupId,
          option_ids: g.optionIds,
          is_required: g.isRequired,
          sort_order: idx,
        }))
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Product ID required' }, { status: 400 });
  }

  const { error } = await session.supabase.from('products').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
