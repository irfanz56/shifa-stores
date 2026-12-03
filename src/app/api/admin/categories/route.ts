import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/supabase/admin-auth';
import { categoryInputSchema } from '@/lib/validation';

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();
    const parsed = categoryInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid category data' },
        { status: 400 }
      );
    }

    const c = parsed.data;
    const { data, error } = await session.supabase
      .from('categories')
      .insert({
        name: c.name,
        slug: c.slug,
        parent_id: c.parentId || null,
        section: c.section,
        image_url: c.imageUrl || null,
        description: c.description,
        sort_order: c.sortOrder,
        is_active: c.isActive,
      })
      .select('id')
      .single();

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true, id: data?.id });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body' }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();
    const idCheck = z.object({ id: z.string().uuid() }).safeParse(body);
    if (!idCheck.success) {
      return NextResponse.json({ ok: false, error: 'Category ID required' }, { status: 400 });
    }

    const parsed = categoryInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid category data' },
        { status: 400 }
      );
    }

    const c = parsed.data;
    const { error } = await session.supabase
      .from('categories')
      .update({
        name: c.name,
        slug: c.slug,
        parent_id: c.parentId || null,
        section: c.section,
        image_url: c.imageUrl || null,
        description: c.description,
        sort_order: c.sortOrder,
        is_active: c.isActive,
      })
      .eq('id', idCheck.data.id);

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body' }, { status: 400 });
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
    return NextResponse.json({ ok: false, error: 'Category ID required' }, { status: 400 });
  }

  const { error } = await session.supabase.from('categories').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
