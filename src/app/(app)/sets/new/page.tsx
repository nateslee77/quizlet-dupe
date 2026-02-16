import { createServerSupabase } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { SetEditor } from '@/components/sets/set-editor';

export const dynamic = 'force-dynamic';

export default async function NewSetPage() {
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
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-purple-900">Create new set</h1>
      <SetEditor folders={folders || []} />
    </div>
  );
}
