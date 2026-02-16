import { createServerSupabase } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { MCStudy } from './client';

export const dynamic = 'force-dynamic';

export default async function MCPage({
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
    .eq('type', 'mc')
    .order('position');

  return <MCStudy set={set} questions={questions || []} />;
}
