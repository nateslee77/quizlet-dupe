import { createServerSupabase } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

import {
  BookOpen,
  FolderOpen,
  Plus,
  Clock,
  Search,
} from 'lucide-react';
import { DashboardSearch } from './search';

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: sets }, { data: folders }] = await Promise.all([
    supabase
      .from('sets')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(10),
    supabase.from('folders').select('*').order('name'),
  ]);

  // Get question counts per set
  const setIds = (sets || []).map((s) => s.id);
  const { data: questionCounts } = setIds.length
    ? await supabase
        .from('questions')
        .select('set_id')
        .in('set_id', setIds)
    : { data: [] };

  const countMap: Record<string, number> = {};
  (questionCounts || []).forEach((q: any) => {
    countMap[q.set_id] = (countMap[q.set_id] || 0) + 1;
  });

  return (
    <div className="animate-fade-in-up space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-purple-900">Dashboard</h1>
          <p className="mt-1 text-purple-500">Welcome back! Ready to study?</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/sets/new"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-purple-600 px-5 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" /> New Set
          </Link>
        </div>
      </div>

      {/* Search */}
      <DashboardSearch />

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="glass rounded-2xl p-5">
          <BookOpen className="mb-2 h-6 w-6 text-purple-500" />
          <p className="text-2xl font-bold text-purple-900">{sets?.length || 0}</p>
          <p className="text-sm text-purple-500">Study sets</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <FolderOpen className="mb-2 h-6 w-6 text-purple-500" />
          <p className="text-2xl font-bold text-purple-900">
            {folders?.length || 0}
          </p>
          <p className="text-sm text-purple-500">Folders</p>
        </div>
        <div className="glass col-span-2 rounded-2xl p-5 sm:col-span-1">
          <Clock className="mb-2 h-6 w-6 text-purple-500" />
          <p className="text-2xl font-bold text-purple-900">
            {Object.values(countMap).reduce((a, b) => a + b, 0)}
          </p>
          <p className="text-sm text-purple-500">Total questions</p>
        </div>
      </div>

      {/* Recent sets */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-purple-900">Recent sets</h2>
        {!sets || sets.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <BookOpen className="mx-auto mb-3 h-10 w-10 text-purple-300" />
            <p className="text-purple-500">No sets yet.</p>
            <Link
              href="/sets/new"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-purple-600 hover:underline"
            >
              <Plus className="h-4 w-4" /> Create your first set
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
                  <div className="mt-3 flex items-center gap-3 text-xs text-purple-400">
                    <span>{countMap[set.id] || 0} questions</span>
                    <span>
                      {new Date(set.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Folders */}
      {folders && folders.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-purple-900">Folders</h2>
            <Link
              href="/folders"
              className="text-sm font-medium text-purple-600 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="stagger-children grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {folders.slice(0, 6).map((folder) => (
              <Link key={folder.id} href={`/folders/${folder.id}`}>
                <div className="glass glass-hover flex items-center gap-3 rounded-2xl p-4 transition-all">
                  <FolderOpen className="h-5 w-5 text-purple-500" />
                  <span className="font-medium text-purple-900">{folder.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
