'use client';

import type { QuestionDraft } from '@/types/database';
import { GlassCard, GlassButton } from '@/components/glass';
import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ParserPreviewProps {
  questions: QuestionDraft[];
  errors: { blockIndex: number; message: string; raw: string }[];
  onSelectCorrect: (questionIndex: number, choiceIndex: number) => void;
  onRemoveQuestion: (index: number) => void;
}

export function ParserPreview({
  questions,
  errors,
  onSelectCorrect,
  onRemoveQuestion,
}: ParserPreviewProps) {
  if (questions.length === 0 && errors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-purple-400">
        <HelpCircle className="mb-3 h-10 w-10" />
        <p className="text-sm">Paste your text above and click Parse</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-purple-800">
          Parsed: {questions.length} questions
          {errors.length > 0 && (
            <span className="ml-2 text-red-500">({errors.length} errors)</span>
          )}
        </h3>
      </div>

      {/* Errors */}
      {errors.map((err, i) => (
        <GlassCard key={`err-${i}`} className="border-red-300/40 bg-red-50/50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-red-700">
                Block {err.blockIndex + 1}: {err.message}
              </p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-red-100/50 p-2 text-xs text-red-600">
                {err.raw}
              </pre>
            </div>
          </div>
        </GlassCard>
      ))}

      {/* Questions */}
      {questions.map((q, qi) => (
        <GlassCard key={qi} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-semibold',
                  q.type === 'definition' && 'bg-blue-100 text-blue-700',
                  q.type === 'mc' && 'bg-purple-100 text-purple-700',
                  q.type === 'fib' && 'bg-emerald-100 text-emerald-700'
                )}
              >
                {q.type === 'definition'
                  ? 'DEF'
                  : q.type === 'mc'
                  ? 'MC'
                  : 'FIB'}
              </span>
              <span className="text-xs text-purple-400">#{qi + 1}</span>
            </div>
            <button
              onClick={() => onRemoveQuestion(qi)}
              className="text-xs text-red-400 hover:text-red-600"
            >
              Remove
            </button>
          </div>

          <p className="mt-2 font-medium text-purple-900">{q.prompt}</p>

          {q.type === 'definition' && (
            <p className="mt-1 text-sm text-purple-600">{q.answer}</p>
          )}

          {q.type === 'fib' && (
            <p className="mt-1 text-sm text-emerald-600">
              Answer: <span className="font-semibold">{q.answer}</span>
            </p>
          )}

          {q.type === 'mc' && q.choices && (
            <div className="mt-3 space-y-1.5">
              {q.needsCorrectAnswer && (
                <p className="text-xs font-medium text-amber-600">
                  Select the correct answer:
                </p>
              )}
              {q.choices.map((choice, ci) => (
                <button
                  key={ci}
                  onClick={() => onSelectCorrect(qi, ci)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-all',
                    q.correct_index === ci
                      ? 'bg-green-100/80 text-green-800 ring-1 ring-green-400/40'
                      : 'hover:bg-purple-50 text-purple-700'
                  )}
                >
                  {q.correct_index === ci ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                  ) : (
                    <div className="h-4 w-4 shrink-0 rounded-full border-2 border-purple-300" />
                  )}
                  {choice}
                </button>
              ))}
            </div>
          )}
        </GlassCard>
      ))}
    </div>
  );
}
