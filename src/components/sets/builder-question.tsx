'use client';

import type { QuestionDraft, QuestionType } from '@/types/database';
import { GlassCard, GlassButton, GlassInput } from '@/components/glass';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Copy,
  GripVertical,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface BuilderQuestionProps {
  question: QuestionDraft;
  index: number;
  onChange: (index: number, q: QuestionDraft) => void;
  onDelete: (index: number) => void;
  onDuplicate: (index: number) => void;
}

export function BuilderQuestion({
  question,
  index,
  onChange,
  onDelete,
  onDuplicate,
}: BuilderQuestionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id || `q-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const updateField = <K extends keyof QuestionDraft>(
    field: K,
    value: QuestionDraft[K]
  ) => {
    onChange(index, { ...question, [field]: value });
  };

  const updateChoice = (choiceIndex: number, value: string) => {
    const newChoices = [...(question.choices || [])];
    newChoices[choiceIndex] = value;
    onChange(index, { ...question, choices: newChoices });
  };

  const addChoice = () => {
    const newChoices = [...(question.choices || []), ''];
    onChange(index, { ...question, choices: newChoices });
  };

  const removeChoice = (choiceIndex: number) => {
    const newChoices = (question.choices || []).filter(
      (_, i) => i !== choiceIndex
    );
    let newCorrectIndex = question.correct_index;
    if (
      newCorrectIndex !== null &&
      newCorrectIndex !== undefined
    ) {
      if (choiceIndex === newCorrectIndex) newCorrectIndex = null;
      else if (choiceIndex < newCorrectIndex)
        newCorrectIndex = newCorrectIndex - 1;
    }
    onChange(index, {
      ...question,
      choices: newChoices,
      correct_index: newCorrectIndex,
    });
  };

  const handleTypeChange = (newType: QuestionType) => {
    const base: QuestionDraft = {
      ...question,
      type: newType,
      choices: newType === 'mc' ? ['', ''] : null,
      correct_index: null,
      answer: newType === 'fib' ? '' : question.answer,
    };
    if (newType === 'fib' && !question.prompt.includes('____')) {
      base.prompt = question.prompt + ' ____';
    }
    onChange(index, base);
  };

  return (
    <div ref={setNodeRef} style={style}>
      <GlassCard className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab touch-none rounded p-1 text-purple-400 hover:bg-purple-100 active:cursor-grabbing"
              aria-label="Drag to reorder"
            >
              <GripVertical className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold text-purple-400">
              #{index + 1}
            </span>
            <Select
              value={question.type}
              onValueChange={(v) => handleTypeChange(v as QuestionType)}
            >
              <SelectTrigger className="h-7 w-32 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="definition">Definition</SelectItem>
                <SelectItem value="mc">Multiple Choice</SelectItem>
                <SelectItem value="fib">Fill in the Blank</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onDuplicate(index)}
              className="rounded p-1.5 text-purple-400 hover:bg-purple-100 hover:text-purple-600"
              title="Duplicate"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onDelete(index)}
              className="rounded p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600"
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Definition */}
        {question.type === 'definition' && (
          <div className="space-y-3">
            <GlassInput
              placeholder="Term"
              value={question.prompt}
              onChange={(e) => updateField('prompt', e.target.value)}
            />
            <Textarea
              placeholder="Definition"
              value={question.answer}
              onChange={(e) => updateField('answer', e.target.value)}
              className="min-h-[80px] rounded-xl border-purple-200/40 bg-white/60 backdrop-blur-sm focus:ring-2 focus:ring-purple-500/40"
            />
          </div>
        )}

        {/* Multiple Choice */}
        {question.type === 'mc' && (
          <div className="space-y-3">
            <GlassInput
              placeholder="Question prompt"
              value={question.prompt}
              onChange={(e) => updateField('prompt', e.target.value)}
            />
            <div className="space-y-2">
              <p className="text-xs font-medium text-purple-500">
                Click a choice to mark it correct:
              </p>
              {(question.choices || []).map((choice, ci) => (
                <div key={ci} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateField('correct_index', ci)
                    }
                    className={cn(
                      'shrink-0 rounded-full p-0.5 transition-colors',
                      question.correct_index === ci
                        ? 'text-green-600'
                        : 'text-purple-300 hover:text-purple-500'
                    )}
                    title="Mark as correct"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </button>
                  <input
                    className="flex h-9 w-full rounded-lg border border-purple-200/40 bg-white/60 px-3 text-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder={`Choice ${ci + 1}`}
                    value={choice}
                    onChange={(e) => updateChoice(ci, e.target.value)}
                  />
                  {(question.choices || []).length > 2 && (
                    <button
                      onClick={() => removeChoice(ci)}
                      className="shrink-0 text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={addChoice}
                type="button"
              >
                <Plus className="h-3.5 w-3.5" /> Add choice
              </GlassButton>
            </div>
            <Textarea
              placeholder="Explanation (optional)"
              value={question.explanation || ''}
              onChange={(e) =>
                updateField('explanation', e.target.value || null)
              }
              className="min-h-[60px] rounded-xl border-purple-200/40 bg-white/60 backdrop-blur-sm focus:ring-2 focus:ring-purple-500/40"
            />
          </div>
        )}

        {/* Fill in the Blank */}
        {question.type === 'fib' && (
          <div className="space-y-3">
            <Textarea
              placeholder='Sentence with ____ for blanks (e.g. "The capital of France is ____.")'
              value={question.prompt}
              onChange={(e) => updateField('prompt', e.target.value)}
              className="min-h-[80px] rounded-xl border-purple-200/40 bg-white/60 backdrop-blur-sm focus:ring-2 focus:ring-purple-500/40"
            />
            <GlassInput
              placeholder="Correct answer"
              value={question.answer}
              onChange={(e) => updateField('answer', e.target.value)}
            />
          </div>
        )}
      </GlassCard>
    </div>
  );
}
