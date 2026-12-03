import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/supabase/admin-auth';
import { homepageSectionSchema, promotionalBannerSchema } from '@/lib/validation';

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();

    if (body?.kind === 'banner') {
      const parsed = promotionalBannerSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: parsed.error.issues[0]?.message || 'Invalid banner' },
          { status: 400 }
        );
      }
      const b = parsed.data;
      const { error } = await session.supabase.from('promotional_banners').insert({
        title: b.title,
        subtitle: b.subtitle,
        badge_text: b.badgeText,
        cta_label: b.ctaLabel,
        cta_href: b.ctaHref,
        image_url: b.imageUrl || null,
        is_active: b.isActive,
        sort_order: b.sortOrder,
      });

      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    const parsed = homepageSectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid section' },
        { status: 400 }
      );
    }
    const s = parsed.data;
    const { error } = await session.supabase
      .from('homepage_sections')
      .upsert(
        {
          section_key: s.sectionKey,
          title: s.title,
          subtitle: s.subtitle,
          body: s.body,
          image_url: s.imageUrl || null,
          cta_label: s.ctaLabel,
          cta_href: s.ctaHref,
          is_visible: s.isVisible,
          sort_order: s.sortOrder,
        },
        { onConflict: 'section_key' }
      );

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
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
      return NextResponse.json({ ok: false, error: 'Banner ID required' }, { status: 400 });
    }

    const { error } = await session.supabase
      .from('promotional_banners')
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
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Banner ID required' }, { status: 400 });
  }

  const { error } = await session.supabase.from('promotional_banners').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
