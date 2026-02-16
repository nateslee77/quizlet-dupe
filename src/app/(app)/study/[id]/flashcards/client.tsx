'use client';

import { useState } from 'react';
import { GlassButton, GlassCard } from '@/components/glass';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import Link from 'next/link';
import type { Question, StudySet } from '@/types/database';

interface FlashcardStudyProps {
  set: StudySet;
  questions: Question[];
}

export function FlashcardStudy({ set, questions }: FlashcardStudyProps) {
  const [cards, setCards] = useState(questions);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[current];

  const getFront = (q: Question) => {
    if (q.type === 'definition') return q.prompt;
    if (q.type === 'fib') return q.prompt;
    return q.prompt;
  };

  const getBack = (q: Question) => {
    if (q.type === 'definition') return q.answer;
    if (q.type === 'fib') return q.answer;
    if (q.type === 'mc') {
      const choices = (q.choices as string[]) || [];
      return (
        choices[q.correct_index ?? 0] ||
        q.answer ||
        'No answer'
      );
    }
    return q.answer;
  };

  const next = () => {
    setFlipped(false);
    setCurrent((prev) => Math.min(prev + 1, cards.length - 1));
  };

  const prev = () => {
    setFlipped(false);
    setCurrent((prev) => Math.max(prev - 1, 0));
  };

  const shuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrent(0);
    setFlipped(false);
  };

  const reset = () => {
    setCards(questions);
    setCurrent(0);
    setFlipped(false);
  };

  if (cards.length === 0) {
    return (
      <div className="animate-fade-in-up space-y-6 text-center">
        <h1 className="text-2xl font-bold text-purple-900">No cards to study</h1>
        <Link href={`/sets/${set.id}`}>
          <GlassButton variant="primary">Back to set</GlassButton>
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/sets/${set.id}`}
          className="flex items-center gap-2 text-sm text-purple-500 hover:text-purple-700"
        >
          <ArrowLeft className="h-4 w-4" /> {set.title}
        </Link>
        <span className="text-sm font-medium text-purple-400">
          {current + 1} / {cards.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
        <div
          className="h-full rounded-full bg-purple-500 transition-all duration-300"
          style={{
            width: `${((current + 1) / cards.length) * 100}%`,
          }}
        />
      </div>

      {/* Card */}
      <div
        className="flip-card mx-auto w-full max-w-lg cursor-pointer"
        onClick={() => setFlipped(!flipped)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') setFlipped(!flipped);
          if (e.key === 'ArrowRight') next();
          if (e.key === 'ArrowLeft') prev();
        }}
        aria-label={flipped ? 'Show front' : 'Show back'}
      >
        <div
          className={`flip-card-inner relative h-72 sm:h-80 ${
            flipped ? 'flipped' : ''
          }`}
        >
          {/* Front */}
          <div className="flip-card-front absolute inset-0">
            <GlassCard
              strong
              className="flex h-full flex-col items-center justify-center text-center"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-purple-400">
                {card.type === 'definition'
                  ? 'Term'
                  : card.type === 'fib'
                  ? 'Fill in the blank'
                  : 'Question'}
              </p>
              <p className="text-xl font-semibold text-purple-900 sm:text-2xl">
                {getFront(card)}
              </p>
              <p className="mt-4 text-xs text-purple-300">Tap to flip</p>
            </GlassCard>
          </div>
          {/* Back */}
          <div className="flip-card-back absolute inset-0">
            <GlassCard
              strong
              className="flex h-full flex-col items-center justify-center text-center"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-purple-400">
                Answer
              </p>
              <p className="text-xl font-semibold text-purple-900 sm:text-2xl">
                {getBack(card)}
              </p>
              {card.explanation && (
                <p className="mt-3 text-sm text-purple-400">
                  {card.explanation}
                </p>
              )}
            </GlassCard>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <GlassButton
          variant="ghost"
          onClick={prev}
          disabled={current === 0}
        >
          <ArrowLeft className="h-4 w-4" /> Prev
        </GlassButton>
        <GlassButton variant="ghost" onClick={shuffle}>
          <Shuffle className="h-4 w-4" /> Shuffle
        </GlassButton>
        <GlassButton variant="ghost" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Reset
        </GlassButton>
        <GlassButton
          variant="ghost"
          onClick={next}
          disabled={current === cards.length - 1}
        >
          Next <ArrowRight className="h-4 w-4" />
        </GlassButton>
      </div>
    </div>
  );
}
