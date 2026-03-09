import type { AISummary, Difficulty, Discipline, Passage } from '../types';

const API_BASE = '/api/generate';

export async function generatePassages(params: {
  sourceText?: string;
  topic?: string;
  difficulty: Difficulty;
  discipline: Discipline;
  count?: number;
}): Promise<Passage[]> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'generate_passages',
      payload: { ...params, count: params.count ?? 3 },
    }),
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }

  const data = await res.json();
  const passages = (data.passages as string[]).map((text, i) => ({
    id: `${Date.now()}-${i}`,
    text: text.trim(),
    topic: params.topic ?? 'Uploaded Material',
    difficulty: params.difficulty,
    wordCount: text.trim().split(/\s+/).length,
  }));

  // Filter out passages under 30 words
  return passages.filter(p => p.wordCount >= 30);
}

export async function generateSummary(passageText: string): Promise<AISummary> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'generate_summary',
      payload: { passageText },
    }),
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }

  return res.json();
}
