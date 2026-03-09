export type InputMode = 'upload' | 'topic';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type Discipline =
  | 'general'
  | 'sciences'
  | 'humanities'
  | 'law'
  | 'engineering'
  | 'medicine'
  | 'economics';

export interface Passage {
  id: string;
  text: string;
  topic: string;
  difficulty: Difficulty;
  wordCount: number;
}

export interface SessionResult {
  id: string;
  timestamp: number;
  passageId: string;
  topic: string;
  wpm: number;
  accuracy: number;
  durationSeconds: number;
  summary: AISummary | null;
}

export interface AISummary {
  keyConcept: string;
  bulletPoints: string[];
  examTakeaway: string;
}

export type TypingStatus = 'idle' | 'running' | 'finished';

export interface CharState {
  char: string;
  status: 'untyped' | 'correct' | 'incorrect';
}
