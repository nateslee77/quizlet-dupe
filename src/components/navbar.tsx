'use client';

import { createClient } from '@/lib/supabase/client';
import { useAuth } from './auth-provider';
import { GlassButton } from './glass';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
  const { user } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  if (!user) return null;

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/folders', label: 'Folders', icon: FolderOpen },
  ];

  return (
    <nav className="glass-strong sticky top-0 z-50 border-b border-purple-200/20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-lg font-bold text-purple-700"
          >
            <BookOpen className="h-6 w-6" />
            <span className="hidden sm:inline">StudyDeck</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                <GlassButton variant="ghost" size="sm">
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </GlassButton>
              </Link>
            ))}
            <div className="ml-2 flex items-center gap-2 rounded-xl bg-purple-50/60 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                {user.email?.charAt(0).toUpperCase() || '?'}
              </div>
              <span className="max-w-[140px] truncate text-sm text-purple-700">
                {user.email}
              </span>
              <GlassButton variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
              </GlassButton>
            </div>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-purple-100"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-1 animate-fade-in-up">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-purple-800 hover:bg-purple-100 transition-colors"
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-3 rounded-xl bg-purple-50/60 px-4 py-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                {user.email?.charAt(0).toUpperCase() || '?'}
              </div>
              <span className="truncate text-sm text-purple-700">{user.email}</span>
            </div>
            <button
              onClick={() => {
                setMobileOpen(false);
                handleSignOut();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
