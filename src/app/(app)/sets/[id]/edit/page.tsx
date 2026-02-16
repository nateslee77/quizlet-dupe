import { createServerSupabase } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { SetEditor } from '@/components/sets/set-editor';
import type { QuestionDraft } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function EditSetPage({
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

  const { data: folders } = await supabase
    .from('folders')
    .select('*')
    .order('name');

  const initialQuestions: QuestionDraft[] = (questions || []).map((q) => ({
    id: q.id,
    type: q.type as QuestionDraft['type'],
    prompt: q.prompt,
    answer: q.answer,
    choices: q.choices as string[] | null,
    correct_index: q.correct_index,
    explanation: q.explanation,
    position: q.position,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-purple-900">Edit set</h1>
      <SetEditor
        folders={folders || []}
        initialTitle={set.title}
        initialDescription={set.description || ''}
        initialFolderId={set.folder_id}
        initialQuestions={initialQuestions}
        editSetId={id}
      />
    </div>
  );
}
