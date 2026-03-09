# TypeScript Types

[src/types/index.ts](../src/types/index.ts)

Single source of truth for all shared interfaces.

---

## Passage

Represents one AI-generated typing passage.

```ts
interface Passage {
  id: string;
  title: string;
  text: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  wordCount: number;
}
```

---

## SessionResult

Saved to localStorage after each completed typing session.

```ts
interface SessionResult {
  id: string;
  passageId: string;
  topic: string;
  wpm: number;
  accuracy: number;
  duration: number;       // seconds
  completedAt: string;    // ISO timestamp
  aiSummary?: AISummary;
}
```

---

## AISummary

Returned by `POST /api/generate` with action `generate_summary`.

```ts
interface AISummary {
  keyConcept: string;     // 1-sentence overview
  keyPoints: string[];    // 3 bullet points
  examTakeaway: string;   // 1 memorisation fact
}
```

---

## CharState

Used internally by `useTypingEngine` to track each character's status.

```ts
type CharState = 'untyped' | 'correct' | 'incorrect';
```
