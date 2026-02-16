import type { QuestionDraft, QuestionType } from '@/types/database';

export interface ParseResult {
  questions: QuestionDraft[];
  errors: { blockIndex: number; message: string; raw: string }[];
}

export function parseQuizText(text: string): ParseResult {
  const questions: QuestionDraft[] = [];
  const errors: { blockIndex: number; message: string; raw: string }[] = [];

  // Split by blank lines (2+ newlines)
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  blocks.forEach((block, blockIndex) => {
    const lines = block
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.trim().length > 0);

    if (lines.length === 0) return;

    const firstLine = lines[0];

    // Check for FIB: line contains "____"
    if (firstLine.includes('____')) {
      if (lines.length < 2) {
        errors.push({
          blockIndex,
          message: 'Fill-in-the-blank needs an answer on the next line',
          raw: block,
        });
        return;
      }
      questions.push({
        type: 'fib',
        prompt: firstLine.trim(),
        answer: lines[1].trim(),
        choices: null,
        correct_index: null,
        explanation: lines.length > 2 ? lines.slice(2).join(' ').trim() : null,
        position: questions.length,
      });
      return;
    }

    // Check for Definition: first line has a TAB yielding exactly 2 parts
    if (firstLine.includes('\t')) {
      const parts = firstLine.split('\t').map((p) => p.trim());
      if (parts.length === 2 && parts[0] && parts[1]) {
        questions.push({
          type: 'definition',
          prompt: parts[0],
          answer: parts[1],
          choices: null,
          correct_index: null,
          explanation: null,
          position: questions.length,
        });
        return;
      }
    }

    // Check for MC: 2+ lines (first = prompt, rest = choices)
    if (lines.length >= 3) {
      const prompt = lines[0].trim();
      const choiceLines = lines.slice(1);

      // Strip common prefixes like "a)", "A.", "1.", etc.
      const choices = choiceLines.map((c) =>
        c.replace(/^[\s]*(?:[a-zA-Z][.)]\s*|[0-9]+[.)]\s*)/, '').trim()
      );

      // Detect correct answer
      let correctIndex: number | null = null;
      let needsCorrectAnswer = false;
      const cleanedChoices: string[] = [];

      choiceLines.forEach((rawLine, i) => {
        let line = rawLine.trim();
        // Strip letter/number prefix
        line = line.replace(/^(?:[a-zA-Z][.)]\s*|[0-9]+[.)]\s*)/, '').trim();

        let isCorrect = false;

        // Check for "*" prefix
        if (line.startsWith('*')) {
          line = line.slice(1).trim();
          isCorrect = true;
        }
        // Check for "(correct)" suffix
        if (line.toLowerCase().endsWith('(correct)')) {
          line = line.slice(0, -9).trim();
          isCorrect = true;
        }

        if (isCorrect) {
          if (correctIndex !== null) {
            errors.push({
              blockIndex,
              message: 'Multiple answers marked as correct in one question',
              raw: block,
            });
          }
          correctIndex = i;
        }
        cleanedChoices.push(line);
      });

      if (correctIndex === null) {
        needsCorrectAnswer = true;
      }

      // Check for duplicate error (multiple correct)
      const hasMultipleCorrectError = errors.some(
        (e) => e.blockIndex === blockIndex
      );
      if (hasMultipleCorrectError) return;

      questions.push({
        type: 'mc',
        prompt,
        answer: correctIndex !== null ? cleanedChoices[correctIndex] : '',
        choices: cleanedChoices,
        correct_index: correctIndex,
        explanation: null,
        position: questions.length,
        needsCorrectAnswer,
      });
      return;
    }

    // 2-line block with tab? Try definition
    if (lines.length === 2 && !firstLine.includes('\t')) {
      // Could be a definition with term on line 1 and definition on line 2
      // But spec says tab-separated for definition. Treat 2-line as MC needing more choices
      errors.push({
        blockIndex,
        message:
          'Block has only 2 lines. For definitions, use TAB between term and definition on one line. For MC, add at least 2 answer choices.',
        raw: block,
      });
      return;
    }

    // Single line, no tab - can't determine
    if (lines.length === 1) {
      errors.push({
        blockIndex,
        message:
          'Single line without TAB separator. Use term<TAB>definition for definitions, or add answer choices on separate lines for MC.',
        raw: block,
      });
      return;
    }
  });

  return { questions, errors };
}

export function validateQuestion(q: QuestionDraft): string | null {
  if (!q.prompt.trim()) return 'Prompt/term is required';

  switch (q.type) {
    case 'definition':
      if (!q.answer.trim()) return 'Definition is required';
      break;
    case 'mc':
      if (!q.choices || q.choices.length < 2) return 'At least 2 choices required';
      if (q.correct_index === null || q.correct_index === undefined)
        return 'Select the correct answer';
      if (q.choices.some((c) => !c.trim())) return 'All choices must have text';
      break;
    case 'fib':
      if (!q.prompt.includes('____')) return 'Prompt must contain "____" blank';
      if (!q.answer.trim()) return 'Answer is required';
      break;
  }
  return null;
}
