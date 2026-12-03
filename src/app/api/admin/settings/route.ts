import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/supabase/admin-auth';
import { showroomSettingsSchema } from '@/lib/validation';

export async function PATCH(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();
    const parsed = showroomSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid settings payload' },
        { status: 400 }
      );
    }

    const s = parsed.data;
    const { data: existing } = await session.supabase
      .from('showroom_settings')
      .select('id')
      .limit(1)
      .maybeSingle();

    const payload = {
      showroom_name: s.showroomName,
      tagline: s.tagline,
      logo_url: s.logoUrl || null,
      whatsapp_number: s.whatsappNumber,
      phone_number: s.phoneNumber,
      email: s.email,
      address: s.address,
      city_state_pin: s.cityStatePin,
      google_maps_url: s.googleMapsUrl,
      business_hours: s.businessHours,
      social_links: s.socialLinks,
      currency: s.currency,
      currency_symbol: s.currencySymbol,
    };

    const { error } = existing
      ? await session.supabase.from('showroom_settings').update(payload).eq('id', existing.id)
      : await session.supabase.from('showroom_settings').insert(payload);

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body' }, { status: 400 });
  }
}
