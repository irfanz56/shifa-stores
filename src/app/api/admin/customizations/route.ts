import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/supabase/admin-auth';
import {
  customizationGroupSchema,
  customizationOptionSchema,
} from '@/lib/validation';

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();

    if (body?.kind === 'option') {
      const parsed = customizationOptionSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: parsed.error.issues[0]?.message || 'Invalid option' },
          { status: 400 }
        );
      }
      const o = parsed.data;
      const { data, error } = await session.supabase
        .from('customization_options')
        .insert({
          group_id: o.groupId,
          option_name: o.optionName,
          description: o.description,
          hex_color: o.hexColor || null,
          image_url: o.imageUrl || null,
          is_active: o.isActive,
          sort_order: o.sortOrder,
        })
        .select('id')
        .single();

      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true, id: data?.id });
    }

    const parsed = customizationGroupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid group' },
        { status: 400 }
      );
    }
    const g = parsed.data;
    const { data, error } = await session.supabase
      .from('customization_groups')
      .insert({
        name: g.name,
        slug: g.slug,
        description: g.description,
        is_active: g.isActive,
        sort_order: g.sortOrder,
      })
      .select('id')
      .single();

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true, id: data?.id });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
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
      return NextResponse.json({ ok: false, error: 'Valid UUID required' }, { status: 400 });
    }

    if (body?.kind === 'option') {
      const { error } = await session.supabase
        .from('customization_options')
        .update({ is_active: Boolean(body.isActive) })
        .eq('id', idCheck.data.id);
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    const { error } = await session.supabase
      .from('customization_groups')
      .update({ is_active: Boolean(body.isActive) })
      .eq('id', idCheck.data.id);

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const kind = searchParams.get('kind') || 'group';
  if (!id) {
    return NextResponse.json({ ok: false, error: 'ID required' }, { status: 400 });
  }

  const table = kind === 'option' ? 'customization_options' : 'customization_groups';
  const { error } = await session.supabase.from(table).delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
