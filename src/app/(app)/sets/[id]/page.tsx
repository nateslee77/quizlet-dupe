import { createServerSupabase } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

import {
  ArrowLeft,
  BookOpen,
  Brain,
  CheckSquare,
  Layers,
} from 'lucide-react';
import { SetDetailActions } from './actions';
import { cn } from '@/lib/utils';

export default async function SetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: set } = await supabase
    .from('sets')
    .select('*')
    .eq('id', id)
    .single();

  if (!set) notFound();

  const { data: questions } = await supabase
    .from('questions')
    .select('*')
    .eq('set_id', id)
    .order('position');

  const { data: folder } = set.folder_id
    ? await supabase
        .from('folders')
        .select('id, name')
        .eq('id', set.folder_id)
        .single()
    : { data: null };

  const hasMC = questions?.some((q) => q.type === 'mc');
  const hasDef = questions?.some(
    (q) => q.type === 'definition' || q.type === 'fib'
  );

  const typeCounts = {
    definition: questions?.filter((q) => q.type === 'definition').length || 0,
    mc: questions?.filter((q) => q.type === 'mc').length || 0,
    fib: questions?.filter((q) => q.type === 'fib').length || 0,
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link
          href="/dashboard"
          className="mt-1 rounded-lg p-2 text-purple-400 hover:bg-purple-100 hover:text-purple-600 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-purple-900">{set.title}</h1>
          {set.description && (
            <p className="mt-1 text-purple-500">{set.description}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-purple-400">
            {folder && (
              <Link
                href={`/folders/${folder.id}`}
                className="rounded-lg bg-purple-100 px-2 py-0.5 font-medium text-purple-600 hover:bg-purple-200"
              >
                {folder.name}
              </Link>
            )}
            <span>{questions?.length || 0} questions</span>
            <span>Updated {new Date(set.updated_at).toLocaleDateString()}</span>
          </div>
        </div>
        <SetDetailActions setId={id} />
      </div>

      {/* Type breakdown */}
      <div className="flex flex-wrap gap-2">
        {typeCounts.definition > 0 && (
          <span className="rounded-lg bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            {typeCounts.definition} Definition{typeCounts.definition > 1 ? 's' : ''}
          </span>
        )}
        {typeCounts.mc > 0 && (
          <span className="rounded-lg bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
            {typeCounts.mc} Multiple Choice
          </span>
        )}
        {typeCounts.fib > 0 && (
          <span className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            {typeCounts.fib} Fill in the Blank
          </span>
        )}
      </div>

      {/* Study modes */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href={`/study/${id}/flashcards`}>
          <div className="glass glass-hover flex items-center gap-4 rounded-2xl p-5 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <Layers className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900">Flashcards</h3>
              <p className="text-sm text-purple-400">Flip to study</p>
            </div>
          </div>
        </Link>

        <Link href={`/study/${id}/quiz`}>
          <div className="glass glass-hover flex items-center gap-4 rounded-2xl p-5 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Brain className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900">Quiz</h3>
              <p className="text-sm text-purple-400">Mixed question types</p>
            </div>
          </div>
        </Link>

        {hasMC && (
          <Link href={`/study/${id}/mc`}>
            <div className="glass glass-hover flex items-center gap-4 rounded-2xl p-5 transition-all">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                <CheckSquare className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold text-purple-900">MC Only</h3>
                <p className="text-sm text-purple-400">Multiple choice</p>
              </div>
            </div>
          </Link>
        )}
      </div>

      {/* Question preview */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-purple-900">
          Questions
        </h2>
        <div className="space-y-2">
          {questions?.map((q, i) => (
            <div key={q.id} className="glass rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-purple-400">
                  #{i + 1}
                </span>
                <span
                  className={cn(
                    'rounded-md px-2 py-0.5 text-xs font-semibold',
                    q.type === 'definition' && 'bg-blue-100 text-blue-700',
                    q.type === 'mc' && 'bg-purple-100 text-purple-700',
                    q.type === 'fib' && 'bg-emerald-100 text-emerald-700'
                  )}
                >
                  {q.type.toUpperCase()}
                </span>
              </div>
              <p className="font-medium text-purple-900">{q.prompt}</p>
              {q.type === 'definition' && (
                <p className="mt-1 text-sm text-purple-500">{q.answer}</p>
              )}
              {q.type === 'mc' && q.choices && (
                <div className="mt-2 space-y-1">
                  {(q.choices as string[]).map((c, ci) => (
                    <p
                      key={ci}
                      className={cn(
                        'text-sm',
                        ci === q.correct_index
                          ? 'font-semibold text-green-700'
                          : 'text-purple-500'
                      )}
                    >
                      {ci === q.correct_index ? '✓ ' : '  '}
                      {c}
                    </p>
                  ))}
                </div>
              )}
              {q.type === 'fib' && (
                <p className="mt-1 text-sm text-emerald-600">
                  Answer: {q.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
