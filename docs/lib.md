# Utility Libraries

All utilities live in [src/lib/](../src/lib/).

---

## fileParser.ts

[src/lib/fileParser.ts](../src/lib/fileParser.ts)

Extracts plain text from uploaded files before sending to OpenAI.

| Format | Library | Notes |
|--------|---------|-------|
| PDF | PDF.js (pdfjs-dist) | Reads up to 40 pages |
| DOCX | Mammoth | Strips formatting, returns raw text |

Exported function: `parseFile(file: File): Promise<string>`

Throws if the file type is not PDF or DOCX.

---

## openai.ts

[src/lib/openai.ts](../src/lib/openai.ts)

Client-side wrappers that call `POST /api/generate`. Keeps fetch logic out of components.

| Function | Action sent | Returns |
|----------|------------|---------|
| `generatePassages(params)` | `generate_passages` | `Passage[]` |
| `generateSummary(text)` | `generate_summary` | `AISummary` |

---

## utils.ts

[src/lib/utils.ts](../src/lib/utils.ts)

Small formatting helpers used across components.

- `formatTime(seconds)` — converts seconds to `mm:ss` string
- `formatDate(isoString)` — human-readable date for dashboard tables
- Any other shared pure functions
