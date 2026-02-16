'use client';

import { useState, useMemo } from 'react';
import { GlassButton, GlassCard } from '@/components/glass';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Question, StudySet } from '@/types/database';

interface MCStudyProps {
  set: StudySet;
  questions: Question[];
}

interface Answer {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
}

export function MCStudy({ set, questions }: MCStudyProps) {
  const shuffled = useMemo(
    () => [...questions].sort(() => Math.random() - 0.5),
    [questions]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = shuffled[currentIndex];

  const handleSubmit = () => {
    if (selectedChoice === null || !current) return;
    const isCorrect = selectedChoice === current.correct_index;
    setAnswers((prev) => [
      ...prev,
      { questionId: current.id, selectedIndex: selectedChoice, correct: isCorrect },
    ]);
    setSubmitted(true);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= shuffled.length) {
      setFinished(true);
      return;
    }
    setCurrentIndex((p) => p + 1);
    setSelectedChoice(null);
    setSubmitted(false);
  };

  const restart = () => {
    setCurrentIndex(0);
    setAnswers([]);
    setSelectedChoice(null);
    setSubmitted(false);
    setFinished(false);
  };

  if (questions.length === 0) {
    return (
      <div className="animate-fade-in-up text-center space-y-4">
        <h1 className="text-2xl font-bold text-purple-900">
          No multiple choice questions in this set
        </h1>
        <Link href={`/sets/${set.id}`}>
          <GlassButton variant="primary">Back to set</GlassButton>
        </Link>
      </div>
    );
  }

  if (finished) {
    const score = answers.filter((a) => a.correct).length;
    const pct = Math.round((score / answers.length) * 100);
    const incorrect = answers.filter((a) => !a.correct);

    return (
      <div className="animate-fade-in-up mx-auto max-w-lg space-y-6">
        <GlassCard strong className="text-center">
          <Trophy className="mx-auto mb-4 h-12 w-12 text-yellow-500" />
          <h1 className="text-3xl font-bold text-purple-900">Complete!</h1>
          <p className="mt-2 text-5xl font-bold text-purple-700">{pct}%</p>
          <p className="mt-1 text-purple-500">
            {score} of {answers.length} correct
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <GlassButton variant="primary" onClick={restart}>
              <RotateCcw className="h-4 w-4" /> Try again
            </GlassButton>
            <Link href={`/sets/${set.id}`}>
              <GlassButton variant="default">Back to set</GlassButton>
            </Link>
          </div>
        </GlassCard>

        {incorrect.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-purple-900">
              Review ({incorrect.length} incorrect)
            </h2>
            {incorrect.map((a, i) => {
              const q = shuffled.find((q) => q.id === a.questionId)!;
              const choices = (q.choices as string[]) || [];
              return (
                <GlassCard key={i} className="p-4">
                  <p className="font-medium text-purple-900">{q.prompt}</p>
                  <p className="mt-1 text-sm text-red-500">
                    Your answer: {choices[a.selectedIndex]}
                  </p>
                  <p className="text-sm text-green-600">
                    Correct: {choices[q.correct_index ?? 0]}
                  </p>
                  {q.explanation && (
                    <p className="mt-1 text-xs text-purple-400">
                      {q.explanation}
                    </p>
                  )}
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const choices = (current?.choices as string[]) || [];

  return (
    <div className="animate-fade-in-up mx-auto max-w-lg space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/sets/${set.id}`}
          className="flex items-center gap-2 text-sm text-purple-500 hover:text-purple-700"
        >
          <ArrowLeft className="h-4 w-4" /> {set.title}
        </Link>
        <span className="text-sm font-medium text-purple-400">
          {currentIndex + 1} / {shuffled.length}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
        <div
          className="h-full rounded-full bg-purple-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / shuffled.length) * 100}%` }}
        />
      </div>

      <GlassCard strong className="space-y-5">
        <p className="text-xl font-semibold text-purple-900">{current.prompt}</p>

        <div className="space-y-2">
          {choices.map((choice, ci) => {
            const isSelected = selectedChoice === ci;
            const isCorrect = submitted && ci === current.correct_index;
            const isWrong = submitted && isSelected && !isCorrect;
            return (
              <button
                key={ci}
                onClick={() => !submitted && setSelectedChoice(ci)}
                disabled={submitted}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition-all',
                  !submitted && isSelected && 'bg-purple-100 ring-1 ring-purple-400/40',
                  !submitted && !isSelected && 'hover:bg-purple-50',
                  isCorrect && 'bg-green-100 ring-1 ring-green-400/40',
                  isWrong && 'bg-red-100 ring-1 ring-red-400/40'
                )}
              >
                {submitted && isCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                )}
                {submitted && isWrong && (
                  <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                )}
                {(!submitted || (!isCorrect && !isWrong)) && (
                  <div
                    className={cn(
                      'h-5 w-5 shrink-0 rounded-full border-2',
                      isSelected ? 'border-purple-500 bg-purple-500' : 'border-purple-300'
                    )}
                  />
                )}
                <span className={cn(
                  submitted && isCorrect && 'font-semibold text-green-800',
                  submitted && isWrong && 'text-red-700'
                )}>
                  {choice}
                </span>
              </button>
            );
          })}
        </div>

        {submitted && current.explanation && (
          <p className="text-sm text-purple-500">
            {current.explanation}
          </p>
        )}

        <div className="flex justify-end">
          {!submitted ? (
            <GlassButton
              variant="primary"
              onClick={handleSubmit}
              disabled={selectedChoice === null}
            >
              Submit
            </GlassButton>
          ) : (
            <GlassButton variant="primary" onClick={handleNext}>
              {currentIndex + 1 >= shuffled.length ? 'See Results' : 'Next'}
            </GlassButton>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
