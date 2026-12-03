import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { enquiryInputSchema } from '@/lib/validation';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`enquiry:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many enquiries submitted. Please try again in a minute.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = enquiryInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || 'Invalid enquiry data',
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      return NextResponse.json({
        ok: true,
        persisted: false,
        message:
          'Enquiry validated. Connect Supabase to persist enquiries in the Admin Dashboard, or continue directly on WhatsApp.',
      });
    }

    const { error } = await supabase.from('enquiries').insert({
      product_id: data.productId || null,
      product_name_snapshot: data.productNameSnapshot || null,
      product_code_snapshot: data.productCodeSnapshot || null,
      customer_name: data.customerName,
      customer_phone: data.customerPhone,
      customer_email: data.customerEmail || null,
      selected_color: data.selectedColor || null,
      selected_fabric: data.selectedFabric || null,
      selected_config: data.selectedConfig || null,
      selected_customizations: data.selectedCustomizations || {},
      message: data.message,
      source: data.source,
      status: 'new',
    });

    if (error) {
      return NextResponse.json(
        { ok: false, error: 'Unable to save enquiry right now. Please contact us on WhatsApp.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      persisted: true,
      message: 'Your enquiry has been received by the SHIFA STORES showroom team.',
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Malformed request payload' },
      { status: 400 }
    );
  }
}
