'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { AuthLayout } from '@/components/auth/auth-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Use at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSaving(true);
    const { data: { user }, error: sessionError } = await supabase.auth.getUser();
    if (sessionError || !user) {
      setError('Your reset link has expired. Request a new link.');
      setSaving(false);
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }
    await supabase.auth.signOut();
    setDone(true);
    setSaving(false);
  }

  return (
    <AuthLayout>
      <h1 className="text-xl font-bold">Set a new password</h1>
      {done ? (
        <div className="space-y-4">
          <p>Password updated. Sign in with your new password.</p>
          <Button asChild className="w-full"><Link href="/">Sign in</Link></Button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={submit}>
          <Input type="password" autoComplete="new-password" aria-label="New password" placeholder="New password" value={password} onChange={e => setPassword(e.target.value)} disabled={saving} required />
          <Input type="password" autoComplete="new-password" aria-label="Confirm new password" placeholder="Confirm new password" value={confirm} onChange={e => setConfirm(e.target.value)} disabled={saving} required />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Saving…' : 'Change password'}</Button>
          <Link href="/forgot-password" className="block text-sm text-primary">Request a new link</Link>
        </form>
      )}
    </AuthLayout>
  );
}
