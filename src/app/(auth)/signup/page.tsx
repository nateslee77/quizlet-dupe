'use client';

import { createClient } from '@/lib/supabase/client';
import { GlassButton, GlassCard, GlassInput } from '@/components/glass';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/callback`,
      },
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success('Check your email to confirm your account!');
    router.push('/login');
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <GlassCard strong className="w-full max-w-md animate-fade-in-up">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-lg shadow-purple-500/30">
            <BookOpen className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-purple-900">Create account</h1>
          <p className="mt-1 text-sm text-purple-500">Start studying smarter today</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <GlassInput
            id="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <GlassInput
            id="password"
            label="Password"
            type="password"
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <GlassInput
            id="confirm"
            label="Confirm password"
            type="password"
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <GlassButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Sign up'}
          </GlassButton>
        </form>

        <p className="mt-6 text-center text-sm text-purple-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-purple-700 hover:underline">
            Sign in
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
