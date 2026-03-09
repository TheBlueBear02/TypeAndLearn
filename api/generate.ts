import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type Difficulty = 'beginner' | 'intermediate' | 'advanced';
type Discipline = 'general' | 'sciences' | 'humanities' | 'law' | 'engineering' | 'medicine' | 'economics';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { action, payload } = req.body;

  try {
    if (action === 'generate_passages') {
      return await handleGeneratePassages(payload, res);
    }
    if (action === 'generate_summary') {
      return await handleGenerateSummary(payload, res);
    }
    return res.status(400).json({ error: 'Unknown action' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleGeneratePassages(
  payload: {
    sourceText?: string;
    topic?: string;
    difficulty: Difficulty;
    discipline: Discipline;
    count: number;
  },
  res: VercelResponse
) {
  const wordTarget =
    payload.difficulty === 'beginner' ? 80
    : payload.difficulty === 'intermediate' ? 120
    : 160;

  const sourceContext = payload.sourceText
    ? `Based ONLY on the following source material, do not invent facts:\n\n"""${payload.sourceText.slice(0, 6000)}"""\n\n`
    : `Topic: ${payload.topic}\nDiscipline: ${payload.discipline}\n\n`;

  const difficultyRules =
    payload.difficulty === 'beginner'
      ? 'Use short sentences (under 15 words). Simple vocabulary.'
      : payload.difficulty === 'intermediate'
      ? 'Mix short and medium sentences. Academic vocabulary.'
      : 'Use complex, dense sentences. Technical terminology appropriate to the subject.';

  const systemPrompt = `You are an academic typing tutor. Generate educational typing passages.
Rules:
- Each passage must be exactly ${wordTarget}–${wordTarget + 20} words
- Plain prose only — no bullet points, no markdown, no special characters, no numbers written as digits (write them as words)
- ${difficultyRules}
- Factually accurate. Educationally valuable.
- Respond with a JSON object with key "passages" containing an array of exactly ${payload.count} passage strings. No other text.`;

  const userPrompt = `${sourceContext}Generate ${payload.count} unique typing passages.`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const raw = completion.choices[0].message.content ?? '{}';
  const parsed = JSON.parse(raw);
  return res.json({ passages: parsed.passages ?? [] });
}

async function handleGenerateSummary(
  payload: { passageText: string },
  res: VercelResponse
) {
  const systemPrompt = `You are an academic study assistant. Given a passage of text, produce a structured academic summary.
Respond with a JSON object with exactly these keys:
- "keyConcept": one sentence describing the main idea
- "bulletPoints": array of exactly 3 strings, each defining a key term or sub-concept from the passage
- "examTakeaway": one sentence phrased as an exam-style fact to memorize
No other keys. No markdown.`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Passage:\n\n"${payload.passageText}"` },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  const raw = completion.choices[0].message.content ?? '{}';
  return res.json(JSON.parse(raw));
}
