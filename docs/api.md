# API — Serverless Function

[api/generate.ts](../api/generate.ts)

## Purpose

A single Vercel serverless function that acts as a secure proxy to the OpenAI API. The API key never reaches the browser.

## Endpoint

```
POST /api/generate
Content-Type: application/json
```

## Actions

Dispatched by the `action` field in the request body.

### `generate_passages`

Generates 3 typing passages from a topic or extracted document text.

Request:
```json
{
  "action": "generate_passages",
  "topic": "string",
  "difficulty": "beginner | intermediate | advanced",
  "discipline": "string",
  "sourceText": "string (optional, from uploaded file)"
}
```

Response: array of `Passage` objects with `id`, `title`, `text`, `difficulty`, `wordCount`.

OpenAI model: `gpt-4o-mini` with JSON mode.

---

### `generate_summary`

Generates an educational summary of a passage after the user finishes typing it.

Request:
```json
{
  "action": "generate_summary",
  "passage": "string"
}
```

Response: `AISummary` object with `keyConcept`, `keyPoints[]`, `examTakeaway`.

OpenAI model: `gpt-4o-mini` with JSON mode.

## Client-side wrappers

[src/lib/openai.ts](../src/lib/openai.ts) contains `generatePassages()` and `generateSummary()` — simple `fetch` wrappers used by the components.
