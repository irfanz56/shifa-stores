import { createServerSupabaseClient } from './server';

export async function requireAdminSession() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false as const, status: 503, error: 'Supabase is not configured' };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false as const, status: 401, error: 'Authentication required' };
  }

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('id, role, is_active')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (profileError || !profile) {
    return {
      ok: false as const,
      status: 403,
      error: 'Administrator authorization required',
    };
  }

  return { ok: true as const, supabase, user, profile };
}
