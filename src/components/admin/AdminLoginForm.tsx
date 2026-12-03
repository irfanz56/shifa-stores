'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Lock, LogIn } from 'lucide-react';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { ShifaLogo } from '@/components/brand/ShifaLogo';

interface AdminLoginFormProps {
  isConfigured: boolean;
  unauthorizedEmail?: string | null;
}

export function AdminLoginForm({
  isConfigured,
  unauthorizedEmail,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    unauthorizedEmail
      ? `Signed in as ${unauthorizedEmail}, which is not registered as an active administrator in admin_profiles.`
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg('Supabase environment variables are not configured.');
      setLoading(false);
      return;
    }

    if (recoveryMode) {
      const redirectTo = `${window.location.origin}/admin/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });
      setLoading(false);
      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg(
          'If an administrator account exists for that email, a password reset link has been sent.'
        );
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    router.push('/admin');
    router.refresh();
  };

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setErrorMsg(null);
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F5F0] px-4 py-12">
      <div className="w-full max-w-md border border-[#DED8CE] bg-white p-8">
        <div className="flex items-center justify-between border-b border-[#EDE8DF] pb-5">
          <ShifaLogo />
          <Lock className="h-5 w-5 text-[#626B54]" />
        </div>

        <h1 className="mt-6 font-serif text-3xl text-[#252525]">
          {recoveryMode ? 'Reset Admin Password' : 'Showroom Admin Portal'}
        </h1>
        <p className="mt-2 text-sm text-[#4F4D49]">
          {recoveryMode
            ? 'Enter your authorized administrator email to receive a secure password recovery link.'
            : 'Private administrator console. Public registration is disabled—only authorized SHIFA STORES accounts may access this area.'}
        </p>

        {!isConfigured ? (
          <div className="mt-6 border border-[#A99C8B]/60 bg-[#EDE8DF]/55 p-4 text-xs leading-relaxed text-[#252525]">
            <p className="font-semibold tracking-[0.08em] uppercase">
              Supabase Configuration Required
            </p>
            <p className="mt-2">
              To activate live Admin authentication and the 12-table PostgreSQL database:
            </p>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>
                Copy <code className="bg-white px-1">.env.example</code> to{' '}
                <code className="bg-white px-1">.env.local</code> and add your Supabase URL
                &amp; Anon Key.
              </li>
              <li>
                Run <code className="bg-white px-1">supabase/schema.sql</code> in the
                Supabase SQL Editor.
              </li>
              <li>
                Create your admin user in Supabase Auth and insert its UUID into{' '}
                <code className="bg-white px-1">public.admin_profiles</code>.
              </li>
            </ol>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {errorMsg && (
              <div
                role="alert"
                className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="border border-[#626B54]/40 bg-[#626B54]/10 px-3.5 py-2.5 text-xs text-[#47503B]">
                {infoMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shifastores.in"
                className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
              />
            </div>

            {!recoveryMode && (
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode(true);
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="text-[11px] text-[#626B54] underline underline-offset-4 hover:text-[#252525]"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-[#252525] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#3A3834] disabled:opacity-60"
            >
              {recoveryMode ? <KeyRound className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
              <span>
                {loading
                  ? 'Please wait...'
                  : recoveryMode
                    ? 'Send Password Recovery Email'
                    : 'Sign In to Dashboard'}
              </span>
            </button>

            {recoveryMode && (
              <button
                type="button"
                onClick={() => {
                  setRecoveryMode(false);
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="w-full border border-[#DED8CE] py-2.5 text-xs text-[#4F4D49] hover:text-[#252525]"
              >
                Back to Password Sign In
              </button>
            )}

            {unauthorizedEmail && (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full border border-[#DED8CE] py-2.5 text-xs text-[#4F4D49] hover:text-[#252525]"
              >
                Sign out current account
              </button>
            )}
          </form>
        )}

        <div className="mt-6 border-t border-[#EDE8DF] pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#5F5446] hover:text-[#252525]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to SHIFA STORES Showroom</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
