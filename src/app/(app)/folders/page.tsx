import { createServerSupabase } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

import { FolderOpen } from 'lucide-react';
import { FolderActions } from './folder-actions';

export default async function FoldersPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: folders } = await supabase
    .from('folders')
    .select('*')
    .order('name');

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-purple-900">Folders</h1>
        <FolderActions />
      </div>

      {!folders || folders.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <FolderOpen className="mx-auto mb-3 h-10 w-10 text-purple-300" />
          <p className="text-purple-500">No folders yet. Create one to organize your sets.</p>
        </div>
      ) : (
        <div className="stagger-children grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {folders.map((folder) => (
            <Link key={folder.id} href={`/folders/${folder.id}`}>
              <div className="glass glass-hover flex items-center gap-3 rounded-2xl p-5 transition-all">
                <FolderOpen className="h-6 w-6 text-purple-500" />
                <div>
                  <h3 className="font-semibold text-purple-900">{folder.name}</h3>
                  <p className="text-xs text-purple-400">
                    {new Date(folder.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
