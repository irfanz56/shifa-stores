'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { ShifaLogo } from '@/components/brand/ShifaLogo';

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg('Supabase is not configured.');
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push('/admin');
      router.refresh();
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 py-12">
      <div className="w-full max-w-md border border-[#DED8CE] bg-white p-8">
        <div className="flex items-center justify-between border-b border-[#EDE8DF] pb-5">
          <ShifaLogo />
          <KeyRound className="h-5 w-5 text-[#626B54]" />
        </div>
        <h1 className="mt-6 font-serif text-3xl text-[#252525]">Set New Password</h1>

        {success ? (
          <div className="mt-4 border border-[#626B54]/40 bg-[#626B54]/10 p-4 text-sm text-[#47503B]">
            Password updated successfully. Redirecting to Admin Dashboard...
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="mt-6 space-y-4">
            {errorMsg && (
              <div className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#252525] uppercase">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252525] uppercase">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-[#252525] py-3 text-xs font-semibold tracking-[0.1em] text-white uppercase"
            >
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[#EDE8DF] pt-4 text-xs">
          <Link href="/admin/login" className="text-[#5F5446] hover:text-[#252525]">
            Back to Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}
