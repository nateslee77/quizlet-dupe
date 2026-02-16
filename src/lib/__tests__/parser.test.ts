import { describe, it, expect } from 'vitest';
import { parseQuizText, validateQuestion } from '../parser';

describe('parseQuizText', () => {
  it('parses tab-separated definitions', () => {
    const result = parseQuizText('laptop\tis an electronic device');
    expect(result.errors).toHaveLength(0);
    expect(result.questions).toHaveLength(1);
    expect(result.questions[0].type).toBe('definition');
    expect(result.questions[0].prompt).toBe('laptop');
    expect(result.questions[0].answer).toBe('is an electronic device');
  });

  it('parses multiple definitions separated by blank lines', () => {
    const text = 'cat\ta small animal\n\ndog\ta loyal pet';
    const result = parseQuizText(text);
    expect(result.errors).toHaveLength(0);
    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].prompt).toBe('cat');
    expect(result.questions[1].prompt).toBe('dog');
  });

  it('parses multiple choice with * correct marker', () => {
    const text = `What is a laptop?
a device
*a computer
a food item`;
    const result = parseQuizText(text);
    expect(result.errors).toHaveLength(0);
    expect(result.questions).toHaveLength(1);
    expect(result.questions[0].type).toBe('mc');
    expect(result.questions[0].correct_index).toBe(1);
    expect(result.questions[0].choices).toEqual([
      'a device',
      'a computer',
      'a food item',
    ]);
    expect(result.questions[0].needsCorrectAnswer).toBeFalsy();
  });

  it('parses MC with (correct) suffix', () => {
    const text = `Capital of France?
London
Paris (correct)
Berlin`;
    const result = parseQuizText(text);
    expect(result.questions[0].correct_index).toBe(1);
    expect(result.questions[0].choices![1]).toBe('Paris');
  });

  it('flags MC with no correct answer as needing selection', () => {
    const text = `What color is the sky?
blue
green
red`;
    const result = parseQuizText(text);
    expect(result.questions[0].needsCorrectAnswer).toBe(true);
    expect(result.questions[0].correct_index).toBeNull();
  });

  it('errors on MC with multiple correct answers', () => {
    const text = `Question?
*answer1
*answer2
answer3`;
    const result = parseQuizText(text);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].message).toContain('Multiple answers');
  });

  it('parses fill-in-the-blank', () => {
    const text = `The capital of France is ____.
Paris`;
    const result = parseQuizText(text);
    expect(result.errors).toHaveLength(0);
    expect(result.questions[0].type).toBe('fib');
    expect(result.questions[0].prompt).toBe('The capital of France is ____.');
    expect(result.questions[0].answer).toBe('Paris');
  });

  it('errors on single line without tab', () => {
    const result = parseQuizText('just a random line');
    expect(result.errors).toHaveLength(1);
  });

  it('errors on FIB without answer', () => {
    const result = parseQuizText('The ____ is big.');
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].message).toContain('answer');
  });

  it('parses mixed types', () => {
    const text = `cat\ta pet

What is 2+2?
3
*4
5

The sky is ____.
blue`;
    const result = parseQuizText(text);
    expect(result.errors).toHaveLength(0);
    expect(result.questions).toHaveLength(3);
    expect(result.questions[0].type).toBe('definition');
    expect(result.questions[1].type).toBe('mc');
    expect(result.questions[2].type).toBe('fib');
  });

  it('strips letter prefixes from choices', () => {
    const text = `Question?
a) first
b) second
c) *third`;
    const result = parseQuizText(text);
    // The * is on the content after stripping prefix
    expect(result.questions[0].choices).toContain('third');
  });

  it('handles multiple blank lines between blocks', () => {
    const text = 'term1\tdef1\n\n\n\nterm2\tdef2';
    const result = parseQuizText(text);
    expect(result.questions).toHaveLength(2);
  });
});

describe('validateQuestion', () => {
  it('validates definition requires answer', () => {
    const err = validateQuestion({
      type: 'definition',
      prompt: 'test',
      answer: '',
      choices: null,
      correct_index: null,
      explanation: null,
      position: 0,
    });
    expect(err).toBe('Definition is required');
  });

  it('validates MC requires correct index', () => {
    const err = validateQuestion({
      type: 'mc',
      prompt: 'test',
      answer: '',
      choices: ['a', 'b'],
      correct_index: null,
      explanation: null,
      position: 0,
    });
    expect(err).toBe('Select the correct answer');
  });

  it('validates FIB requires blank', () => {
    const err = validateQuestion({
      type: 'fib',
      prompt: 'no blank here',
      answer: 'test',
      choices: null,
      correct_index: null,
      explanation: null,
      position: 0,
    });
    expect(err).toBe('Prompt must contain "____" blank');
  });

  it('passes valid definition', () => {
    const err = validateQuestion({
      type: 'definition',
      prompt: 'term',
      answer: 'definition',
      choices: null,
      correct_index: null,
      explanation: null,
      position: 0,
    });
    expect(err).toBeNull();
  });
});
