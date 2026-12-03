import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/supabase/admin-auth';

const statusUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum([
    'new',
    'pending',
    'contacted',
    'quotation_shared',
    'converted',
    'closed',
    'completed',
  ]),
});

const noteCreateSchema = z.object({
  enquiryId: z.string().uuid(),
  note: z.string().trim().min(1, 'Note cannot be empty').max(1000),
});

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.ok) {
    return NextResponse.json({ ok: false, error: session.error }, { status: session.status });
  }

  try {
    const body = await request.json();
    const parsed = noteCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid note' },
        { status: 400 }
      );
    }

    const { error } = await session.supabase.from('enquiry_notes').insert({
      enquiry_id: parsed.data.enquiryId,
      author_id: session.user.id,
      author_email: session.user.email || 'Admin',
      note: parsed.data.note,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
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
    const parsed = statusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid enquiry status' }, { status: 400 });
    }

    const { error } = await session.supabase
      .from('enquiries')
      .update({ status: parsed.data.status })
      .eq('id', parsed.data.id);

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
    return NextResponse.json({ ok: false, error: 'Enquiry ID required' }, { status: 400 });
  }

  const { error } = await session.supabase.from('enquiries').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
