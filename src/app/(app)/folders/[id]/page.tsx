import { createServerSupabase } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

import { BookOpen, ArrowLeft } from 'lucide-react';
import { FolderDetailActions } from './actions';

export default async function FolderDetailPage({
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

  const { data: folder } = await supabase
    .from('folders')
    .select('*')
    .eq('id', id)
    .single();

  if (!folder) notFound();

  const { data: sets } = await supabase
    .from('sets')
    .select('*')
    .eq('folder_id', id)
    .order('updated_at', { ascending: false });

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/folders"
          className="rounded-lg p-2 text-purple-400 hover:bg-purple-100 hover:text-purple-600 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-purple-900">{folder.name}</h1>
          <p className="text-sm text-purple-400">
            {sets?.length || 0} sets
          </p>
        </div>
        <FolderDetailActions folderId={id} folderName={folder.name} />
      </div>

      {!sets || sets.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-purple-300" />
          <p className="text-purple-500">No sets in this folder.</p>
          <Link
            href="/sets/new"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-purple-600 hover:underline"
          >
            Create a set
          </Link>
        </div>
      ) : (
        <div className="stagger-children grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sets.map((set) => (
            <Link key={set.id} href={`/sets/${set.id}`}>
              <div className="glass glass-hover rounded-2xl p-5 transition-all">
                <h3 className="font-semibold text-purple-900 line-clamp-1">
                  {set.title}
                </h3>
                {set.description && (
                  <p className="mt-1 text-sm text-purple-500 line-clamp-2">
                    {set.description}
                  </p>
                )}
                <p className="mt-3 text-xs text-purple-400">
                  {new Date(set.updated_at).toLocaleDateString()}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
