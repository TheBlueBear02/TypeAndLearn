# TypeAndLearn — Project Overview

A full-stack typing practice app where users type AI-generated educational passages, get real-time performance metrics, and receive AI summaries of the content.

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Routing | React Router 7 |
| Charts | Recharts |
| File Parsing | PDF.js, Mammoth (DOCX) |
| Backend | Vercel Serverless Functions |
| AI | OpenAI API (gpt-4o-mini) |
| Storage | localStorage |

## User Flow

```
InputPanel → PassageSelector → TypingArea → ResultsScreen → Dashboard
```

1. User enters a topic or uploads a PDF/DOCX
2. OpenAI generates 3 passages; user picks one
3. User types the passage with live WPM/accuracy tracking
4. Results screen shows stats + AI-generated content summary
5. Session saved to localStorage; Dashboard shows long-term trends

## Key Files

| File | Role |
|------|------|
| [src/App.tsx](../src/App.tsx) | Root component — screen state machine |
| [src/hooks/useTypingEngine.ts](../src/hooks/useTypingEngine.ts) | Core typing logic & metrics |
| [src/hooks/useLocalHistory.ts](../src/hooks/useLocalHistory.ts) | Session persistence |
| [api/generate.ts](../api/generate.ts) | Serverless OpenAI handler |
| [src/lib/fileParser.ts](../src/lib/fileParser.ts) | PDF & DOCX extraction |
| [src/types/index.ts](../src/types/index.ts) | Shared TypeScript interfaces |

## Docs

- [App.md](./App.md) — routing & screen orchestration
- [components.md](./components.md) — UI components overview
- [hooks.md](./hooks.md) — custom hooks
- [api.md](./api.md) — serverless API
- [lib.md](./lib.md) — utility libraries
- [types.md](./types.md) — TypeScript types
