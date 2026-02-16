'use client';

import { useState, useMemo } from 'react';
import { GlassButton, GlassCard, GlassInput } from '@/components/glass';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Question, StudySet } from '@/types/database';

interface QuizStudyProps {
  set: StudySet;
  questions: Question[];
}

interface QuizItem {
  question: Question;
  mode: 'term-to-def' | 'def-to-term' | 'mc' | 'fib';
}

interface Answer {
  questionId: string;
  userAnswer: string;
  correct: boolean;
}

export function QuizStudy({ set, questions }: QuizStudyProps) {
  const [defDirection, setDefDirection] = useState<'term-to-def' | 'def-to-term' | 'both'>('both');
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);

  const quizItems = useMemo(() => {
    const items: QuizItem[] = [];
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    shuffled.forEach((q) => {
      if (q.type === 'definition') {
        if (defDirection === 'both') {
          const mode = Math.random() > 0.5 ? 'term-to-def' : 'def-to-term';
          items.push({ question: q, mode });
        } else {
          items.push({ question: q, mode: defDirection });
        }
      } else if (q.type === 'mc') {
        items.push({ question: q, mode: 'mc' });
      } else {
        items.push({ question: q, mode: 'fib' });
      }
    });
    return items;
  }, [questions, defDirection, started]);

  const currentItem = quizItems[currentIndex];

  const getPrompt = (item: QuizItem) => {
    if (item.mode === 'def-to-term') return item.question.answer;
    return item.question.prompt;
  };

  const getCorrectAnswer = (item: QuizItem) => {
    if (item.mode === 'def-to-term') return item.question.prompt;
    if (item.mode === 'mc') {
      const choices = (item.question.choices as string[]) || [];
      return choices[item.question.correct_index ?? 0] || item.question.answer;
    }
    return item.question.answer;
  };

  const handleSubmit = () => {
    if (!currentItem) return;
    const correctAnswer = getCorrectAnswer(currentItem);
    let isCorrect = false;
    let userAns = '';

    if (currentItem.mode === 'mc') {
      const choices = (currentItem.question.choices as string[]) || [];
      userAns = selectedChoice !== null ? choices[selectedChoice] : '';
      isCorrect = selectedChoice === currentItem.question.correct_index;
    } else {
      userAns = textAnswer.trim();
      isCorrect =
        userAns.toLowerCase() === correctAnswer.toLowerCase();
    }

    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentItem.question.id,
        userAnswer: userAns,
        correct: isCorrect,
      },
    ]);
    setSubmitted(true);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= quizItems.length) {
      setFinished(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedChoice(null);
    setTextAnswer('');
    setSubmitted(false);
  };

  const restart = () => {
    setCurrentIndex(0);
    setAnswers([]);
    setSelectedChoice(null);
    setTextAnswer('');
    setSubmitted(false);
    setFinished(false);
    setStarted(false);
  };

  // Settings screen
  if (!started) {
    const hasDefs = questions.some((q) => q.type === 'definition');
    return (
      <div className="animate-fade-in-up mx-auto max-w-md space-y-6">
        <Link
          href={`/sets/${set.id}`}
          className="flex items-center gap-2 text-sm text-purple-500 hover:text-purple-700"
        >
          <ArrowLeft className="h-4 w-4" /> {set.title}
        </Link>
        <GlassCard strong className="space-y-5">
          <h1 className="text-2xl font-bold text-purple-900">Quiz Settings</h1>
          <p className="text-sm text-purple-500">
            {questions.length} questions will be shuffled
          </p>
          {hasDefs && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-purple-800">
                For definition questions, ask:
              </p>
              {(['term-to-def', 'def-to-term', 'both'] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setDefDirection(opt)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-xl px-4 py-3 text-sm text-left transition-all',
                    defDirection === opt
                      ? 'bg-purple-100 text-purple-800 ring-1 ring-purple-400/40'
                      : 'hover:bg-purple-50 text-purple-600'
                  )}
                >
                  {opt === 'term-to-def' && 'Term → Definition'}
                  {opt === 'def-to-term' && 'Definition → Term'}
                  {opt === 'both' && 'Random (both directions)'}
                </button>
              ))}
            </div>
          )}
          <GlassButton
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => setStarted(true)}
          >
            Start Quiz
          </GlassButton>
        </GlassCard>
      </div>
    );
  }

  // Results screen
  if (finished) {
    const score = answers.filter((a) => a.correct).length;
    const total = answers.length;
    const pct = Math.round((score / total) * 100);
    const incorrect = answers.filter((a) => !a.correct);

    return (
      <div className="animate-fade-in-up mx-auto max-w-lg space-y-6">
        <GlassCard strong className="text-center">
          <Trophy className="mx-auto mb-4 h-12 w-12 text-yellow-500" />
          <h1 className="text-3xl font-bold text-purple-900">Quiz Complete!</h1>
          <p className="mt-2 text-5xl font-bold text-purple-700">{pct}%</p>
          <p className="mt-1 text-purple-500">
            {score} of {total} correct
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
              Review incorrect ({incorrect.length})
            </h2>
            {incorrect.map((a, i) => {
              const q = questions.find((q) => q.id === a.questionId)!;
              const item = quizItems.find(
                (qi) => qi.question.id === a.questionId
              );
              return (
                <GlassCard key={i} className="p-4">
                  <p className="font-medium text-purple-900">
                    {item ? getPrompt(item) : q.prompt}
                  </p>
                  <p className="mt-1 text-sm text-red-500">
                    Your answer: {a.userAnswer || '(empty)'}
                  </p>
                  <p className="text-sm text-green-600">
                    Correct: {item ? getCorrectAnswer(item) : q.answer}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Quiz question
  const choices = (currentItem?.question.choices as string[]) || [];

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
          {currentIndex + 1} / {quizItems.length}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
        <div
          className="h-full rounded-full bg-purple-500 transition-all duration-300"
          style={{
            width: `${((currentIndex + 1) / quizItems.length) * 100}%`,
          }}
        />
      </div>

      <GlassCard strong className="space-y-5">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-purple-400">
            {currentItem.mode === 'term-to-def' && 'What is the definition of:'}
            {currentItem.mode === 'def-to-term' && 'What term matches:'}
            {currentItem.mode === 'mc' && 'Choose the correct answer:'}
            {currentItem.mode === 'fib' && 'Fill in the blank:'}
          </p>
          <p className="text-xl font-semibold text-purple-900">
            {getPrompt(currentItem)}
          </p>
        </div>

        {/* MC choices */}
        {currentItem.mode === 'mc' && (
          <div className="space-y-2">
            {choices.map((choice, ci) => {
              const isSelected = selectedChoice === ci;
              const isCorrect =
                submitted && ci === currentItem.question.correct_index;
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
                        isSelected
                          ? 'border-purple-500 bg-purple-500'
                          : 'border-purple-300'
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
        )}

        {/* Text input for definitions and FIB */}
        {(currentItem.mode === 'term-to-def' ||
          currentItem.mode === 'def-to-term' ||
          currentItem.mode === 'fib') && (
          <div className="space-y-3">
            <GlassInput
              placeholder="Type your answer..."
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              disabled={submitted}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !submitted) handleSubmit();
              }}
            />
            {submitted && (
              <div
                className={cn(
                  'rounded-xl p-3 text-sm',
                  answers[answers.length - 1]?.correct
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-700'
                )}
              >
                {answers[answers.length - 1]?.correct ? (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> Correct!
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4" /> Incorrect
                    </div>
                    <p className="mt-1">
                      Correct answer:{' '}
                      <span className="font-semibold">
                        {getCorrectAnswer(currentItem)}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end">
          {!submitted ? (
            <GlassButton
              variant="primary"
              onClick={handleSubmit}
              disabled={
                currentItem.mode === 'mc'
                  ? selectedChoice === null
                  : !textAnswer.trim()
              }
            >
              Submit
            </GlassButton>
          ) : (
            <GlassButton variant="primary" onClick={handleNext}>
              {currentIndex + 1 >= quizItems.length ? 'See Results' : 'Next'}
            </GlassButton>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
