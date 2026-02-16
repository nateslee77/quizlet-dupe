import { createServerSupabase } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';
import { BookOpen, Brain, Layers, Zap } from 'lucide-react';
import Link from 'next/link';

export default async function HomePage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect('/dashboard');

  return (
    <div className="flex min-h-[85vh] flex-col items-center justify-center text-center">
      <div className="animate-fade-in-up space-y-8">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-600 text-white shadow-xl shadow-purple-500/30">
          <BookOpen className="h-10 w-10" />
        </div>

        <div className="space-y-3">
          <h1 className="text-5xl font-bold tracking-tight text-purple-900 sm:text-6xl">
            StudyDeck
          </h1>
          <p className="mx-auto max-w-md text-lg text-purple-600">
            Create flashcards, quizzes, and study sets. Master any subject with
            smart study tools.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/signup"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-purple-600 px-8 text-base font-semibold text-white shadow-lg shadow-purple-500/30 transition-all hover:bg-purple-700 hover:shadow-purple-500/40 active:scale-[0.97]"
          >
            Get started free
          </Link>
          <Link
            href="/login"
            className="glass glass-hover inline-flex h-12 items-center justify-center gap-2 rounded-xl px-8 text-base font-semibold text-purple-700 transition-all active:scale-[0.97]"
          >
            Sign in
          </Link>
        </div>

        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: Layers,
              title: 'Paste & Go',
              desc: 'Paste your notes and auto-generate flashcards',
            },
            {
              icon: Brain,
              title: 'Smart Study',
              desc: 'Flashcards, quizzes, and multiple choice modes',
            },
            {
              icon: Zap,
              title: 'Organized',
              desc: 'Folders, search, and easy set management',
            },
          ].map((f) => (
            <div key={f.title} className="glass rounded-2xl p-5 text-left">
              <f.icon className="mb-3 h-8 w-8 text-purple-500" />
              <h3 className="font-semibold text-purple-900">{f.title}</h3>
              <p className="mt-1 text-sm text-purple-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
