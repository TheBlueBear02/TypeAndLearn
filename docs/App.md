# App.tsx — Root Orchestrator

[src/App.tsx](../src/App.tsx) | [src/main.tsx](../src/main.tsx)

## Purpose

Acts as the top-level state machine controlling which screen is visible and passing data between screens. Does not contain UI logic beyond routing.

## Screen State Machine

```
'input' → 'selecting' → 'typing' → 'results'
                                        ↓
                                   (back to 'input')
```

| Screen | Component | Trigger |
|--------|-----------|---------|
| `input` | `InputPanel` | App start / reset |
| `selecting` | `PassageSelector` | Passages generated |
| `typing` | `TypingArea` | Passage selected |
| `results` | `ResultsScreen` | Typing finished |

## State Held Here

- `screen` — current active screen
- `passages` — array of AI-generated passage options
- `selectedPassage` — the passage the user chose to type
- `sessionResult` — final WPM/accuracy result passed to ResultsScreen

## Routing

React Router 7 wraps the app. Two routes:
- `/` — the main typing workflow
- `/dashboard` — session history & analytics

NavBar is always rendered; screen components are conditionally rendered below it.
