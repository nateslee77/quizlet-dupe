'use client';

import { useState, useCallback } from 'react';
import { GlassCard, GlassButton, GlassInput } from '@/components/glass';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ParserPreview } from './parser-preview';
import { BuilderQuestion } from './builder-question';
import { parseQuizText, validateQuestion } from '@/lib/parser';
import type { QuestionDraft, QuestionType } from '@/types/database';
import type { Folder } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Save, Loader2 } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface SetEditorProps {
  folders: Folder[];
  initialTitle?: string;
  initialDescription?: string;
  initialFolderId?: string | null;
  initialQuestions?: QuestionDraft[];
  editSetId?: string;
}

export function SetEditor({
  folders,
  initialTitle = '',
  initialDescription = '',
  initialFolderId = null,
  initialQuestions,
  editSetId,
}: SetEditorProps) {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [folderId, setFolderId] = useState<string | null>(initialFolderId);
  const [saving, setSaving] = useState(false);

  // Paste mode state
  const [pasteText, setPasteText] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState<QuestionDraft[]>(
    initialQuestions || []
  );
  const [parseErrors, setParseErrors] = useState<
    { blockIndex: number; message: string; raw: string }[]
  >([]);

  // Builder mode state
  const [builderQuestions, setBuilderQuestions] = useState<QuestionDraft[]>(
    initialQuestions || []
  );

  const [activeTab, setActiveTab] = useState<string>(
    initialQuestions ? 'builder' : 'paste'
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleParse = () => {
    const result = parseQuizText(pasteText);
    setParsedQuestions(result.questions);
    setParseErrors(result.errors);
    if (result.questions.length > 0 && result.errors.length === 0) {
      toast.success(`Parsed ${result.questions.length} questions`);
    } else if (result.errors.length > 0) {
      toast.warning(
        `Parsed ${result.questions.length} questions with ${result.errors.length} errors`
      );
    }
  };

  const handleSelectCorrect = (qIndex: number, choiceIndex: number) => {
    const updated = [...parsedQuestions];
    updated[qIndex] = {
      ...updated[qIndex],
      correct_index: choiceIndex,
      answer: updated[qIndex].choices?.[choiceIndex] || '',
      needsCorrectAnswer: false,
    };
    setParsedQuestions(updated);
  };

  const handleRemoveParsed = (index: number) => {
    setParsedQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUseParsed = () => {
    setBuilderQuestions(parsedQuestions.map((q, i) => ({ ...q, position: i })));
    setActiveTab('builder');
    toast.success('Questions loaded into builder');
  };

  // Builder
  const addQuestion = (type: QuestionType = 'definition') => {
    const newQ: QuestionDraft = {
      id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type,
      prompt: '',
      answer: '',
      choices: type === 'mc' ? ['', ''] : null,
      correct_index: null,
      explanation: null,
      position: builderQuestions.length,
    };
    setBuilderQuestions((prev) => [...prev, newQ]);
  };

  const updateBuilderQuestion = (index: number, q: QuestionDraft) => {
    setBuilderQuestions((prev) => prev.map((item, i) => (i === index ? q : item)));
  };

  const deleteBuilderQuestion = (index: number) => {
    setBuilderQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const duplicateBuilderQuestion = (index: number) => {
    const q = builderQuestions[index];
    const dup: QuestionDraft = {
      ...q,
      id: `dup-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      position: builderQuestions.length,
    };
    setBuilderQuestions((prev) => [
      ...prev.slice(0, index + 1),
      dup,
      ...prev.slice(index + 1),
    ]);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setBuilderQuestions((items) => {
      const oldIndex = items.findIndex(
        (item) => (item.id || `q-${items.indexOf(item)}`) === active.id
      );
      const newIndex = items.findIndex(
        (item) => (item.id || `q-${items.indexOf(item)}`) === over.id
      );
      return arrayMove(items, oldIndex, newIndex);
    });
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    const questions = builderQuestions;
    if (questions.length === 0) {
      toast.error('Add at least one question');
      return;
    }

    // Validate all
    for (let i = 0; i < questions.length; i++) {
      const err = validateQuestion(questions[i]);
      if (err) {
        toast.error(`Question ${i + 1}: ${err}`);
        return;
      }
    }

    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      if (editSetId) {
        // Update existing set
        const { error: setError } = await supabase
          .from('sets')
          .update({
            title: title.trim(),
            description: description.trim(),
            folder_id: folderId || null,
          })
          .eq('id', editSetId);
        if (setError) throw setError;

        // Delete old questions and insert new
        await supabase.from('questions').delete().eq('set_id', editSetId);

        const questionRows = questions.map((q, i) => ({
          set_id: editSetId,
          type: q.type,
          prompt: q.prompt.trim(),
          answer: q.answer.trim(),
          choices: q.choices,
          correct_index: q.correct_index,
          explanation: q.explanation,
          position: i,
        }));
        const { error: qError } = await supabase
          .from('questions')
          .insert(questionRows);
        if (qError) throw qError;

        toast.success('Set updated!');
        router.push(`/sets/${editSetId}`);
      } else {
        // Create new set
        const { data: newSet, error: setError } = await supabase
          .from('sets')
          .insert({
            user_id: user.id,
            title: title.trim(),
            description: description.trim(),
            folder_id: folderId || null,
          })
          .select()
          .single();
        if (setError) throw setError;

        const questionRows = questions.map((q, i) => ({
          set_id: newSet.id,
          type: q.type,
          prompt: q.prompt.trim(),
          answer: q.answer.trim(),
          choices: q.choices,
          correct_index: q.correct_index,
          explanation: q.explanation,
          position: i,
        }));
        const { error: qError } = await supabase
          .from('questions')
          .insert(questionRows);
        if (qError) throw qError;

        toast.success('Set created!');
        router.push(`/sets/${newSet.id}`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Title & meta */}
      <GlassCard strong className="space-y-4">
        <GlassInput
          id="title"
          label="Title"
          placeholder="My study set"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <GlassInput
          id="desc"
          label="Description (optional)"
          placeholder="What is this set about?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {folders.length > 0 && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-purple-900">
              Folder (optional)
            </label>
            <Select
              value={folderId || 'none'}
              onValueChange={(v) => setFolderId(v === 'none' ? null : v)}
            >
              <SelectTrigger className="rounded-xl border-purple-200/40 bg-white/60">
                <SelectValue placeholder="No folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No folder</SelectItem>
                {folders.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </GlassCard>

      {/* Questions editor */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="glass w-full justify-start rounded-xl">
          <TabsTrigger
            value="paste"
            className="rounded-lg data-[state=active]:bg-purple-600 data-[state=active]:text-white"
          >
            Paste Mode
          </TabsTrigger>
          <TabsTrigger
            value="builder"
            className="rounded-lg data-[state=active]:bg-purple-600 data-[state=active]:text-white"
          >
            Builder Mode
          </TabsTrigger>
        </TabsList>

        <TabsContent value="paste" className="mt-4 space-y-4">
          <GlassCard className="space-y-4">
            <Textarea
              placeholder={`Paste your content here...\n\nDefinitions (tab-separated):\nlaptop\tis an electronic device\n\nMultiple choice:\nWhat is a laptop?\na device\na toy\n*a computer (this is correct)\na food item\n\nFill in the blank:\nThe capital of France is ____.\nParis`}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              className="min-h-[200px] rounded-xl border-purple-200/40 bg-white/60 font-mono text-sm backdrop-blur-sm focus:ring-2 focus:ring-purple-500/40"
            />
            <div className="flex gap-2">
              <GlassButton variant="primary" onClick={handleParse}>
                Parse text
              </GlassButton>
              {parsedQuestions.length > 0 && (
                <GlassButton variant="default" onClick={handleUseParsed}>
                  Use in Builder ({parsedQuestions.length})
                </GlassButton>
              )}
            </div>
          </GlassCard>

          <ParserPreview
            questions={parsedQuestions}
            errors={parseErrors}
            onSelectCorrect={handleSelectCorrect}
            onRemoveQuestion={handleRemoveParsed}
          />
        </TabsContent>

        <TabsContent value="builder" className="mt-4 space-y-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={builderQuestions.map(
                (q, i) => q.id || `q-${i}`
              )}
              strategy={verticalListSortingStrategy}
            >
              {builderQuestions.map((q, i) => (
                <BuilderQuestion
                  key={q.id || `q-${i}`}
                  question={q}
                  index={i}
                  onChange={updateBuilderQuestion}
                  onDelete={deleteBuilderQuestion}
                  onDuplicate={duplicateBuilderQuestion}
                />
              ))}
            </SortableContext>
          </DndContext>

          {builderQuestions.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-purple-400">
              <p className="text-sm">
                No questions yet. Add one below or paste text in Paste Mode.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <GlassButton
              variant="default"
              onClick={() => addQuestion('definition')}
            >
              <Plus className="h-4 w-4" /> Definition
            </GlassButton>
            <GlassButton
              variant="default"
              onClick={() => addQuestion('mc')}
            >
              <Plus className="h-4 w-4" /> Multiple Choice
            </GlassButton>
            <GlassButton
              variant="default"
              onClick={() => addQuestion('fib')}
            >
              <Plus className="h-4 w-4" /> Fill in the Blank
            </GlassButton>
          </div>
        </TabsContent>
      </Tabs>

      {/* Save */}
      <div className="flex justify-end">
        <GlassButton
          variant="primary"
          size="lg"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" /> {editSetId ? 'Update Set' : 'Create Set'}
            </>
          )}
        </GlassButton>
      </div>
    </div>
  );
}
