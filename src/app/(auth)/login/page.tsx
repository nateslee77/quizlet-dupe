'use client';

import { createClient } from '@/lib/supabase/client';
import { GlassButton } from '@/components/glass';
import { GlassCard } from '@/components/glass';
import { GlassInput } from '@/components/glass';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    router.push('/dashboard');
    router.refresh();
  };

  const handleMagicLink = async () => {
    if (!email) {
      toast.error('Enter your email first');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/callback` },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Check your email for a magic link!');
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <GlassCard strong className="w-full max-w-md animate-fade-in-up">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-lg shadow-purple-500/30">
            <BookOpen className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-purple-900">Welcome back</h1>
          <p className="mt-1 text-sm text-purple-500">Sign in to StudyDeck</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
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
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <GlassButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </GlassButton>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-purple-200/40" />
          <span className="text-xs text-purple-400">or</span>
          <div className="h-px flex-1 bg-purple-200/40" />
        </div>

        <GlassButton
          variant="default"
          size="lg"
          className="w-full"
          onClick={handleMagicLink}
          disabled={loading}
        >
          Send magic link
        </GlassButton>

        <p className="mt-6 text-center text-sm text-purple-500">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="font-semibold text-purple-700 hover:underline">
            Sign up
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
