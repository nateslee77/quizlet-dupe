export type QuestionType = 'definition' | 'mc' | 'fib';

export interface Folder {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface StudySet {
  id: string;
  user_id: string;
  folder_id: string | null;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  set_id: string;
  type: QuestionType;
  prompt: string;
  answer: string;
  choices: string[] | null;
  correct_index: number | null;
  explanation: string | null;
  position: number;
}

// For creating/editing (no id yet)
export interface QuestionDraft {
  id?: string;
  type: QuestionType;
  prompt: string;
  answer: string;
  choices: string[] | null;
  correct_index: number | null;
  explanation: string | null;
  position: number;
  // Parser metadata
  needsCorrectAnswer?: boolean;
  parseError?: string;
}

export interface StudySetWithQuestions extends StudySet {
  questions: Question[];
}
