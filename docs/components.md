# UI Components

All components live in [src/components/](../src/components/).

---

## InputPanel

[src/components/InputPanel.tsx](../src/components/InputPanel.tsx)

Entry point of the user flow. Lets the user:
- Type a topic (text → OpenAI passage generation)
- Upload a PDF or DOCX (file → extract text → OpenAI passage generation)
- Choose difficulty (beginner / intermediate / advanced)
- Choose discipline (science, history, literature, etc.)

Calls `generatePassages()` from `lib/openai.ts`. On success, passes passages up to App and transitions to `selecting`.

---

## PassageSelector

[src/components/PassageSelector.tsx](../src/components/PassageSelector.tsx)

Shows the 3 AI-generated passages as selectable cards. Each card displays:
- Passage title
- Word count & difficulty badge
- Text preview (first ~100 chars)

Selecting a card transitions App to `typing`.

---

## TypingArea

[src/components/TypingArea.tsx](../src/components/TypingArea.tsx)

The main typing interface. Renders the passage character by character with colour-coded feedback:
- Default — untyped
- Green — correctly typed
- Red underline — mistyped

Uses an invisible `<input>` to capture keystrokes. Delegates all typing logic to `useTypingEngine`. Renders `StatsBar` for live metrics. Tab + Enter restarts the session.

---

## StatsBar

[src/components/StatsBar.tsx](../src/components/StatsBar.tsx)

Thin bar displayed above the typing area showing live stats:
- WPM (words per minute)
- Accuracy %
- Elapsed time

Updates every second via `useTypingEngine`. Uses animated number transitions for polish.

---

## ResultsScreen

[src/components/ResultsScreen.tsx](../src/components/ResultsScreen.tsx)

Displayed after typing finishes. Shows:
- Final WPM, accuracy, time (with count-up animations)
- AI-generated content summary (key concept, 3 bullet points, exam takeaway)

Triggers `generateSummary()` on mount. Saves the session to localStorage via `useLocalHistory`. Has a "Try Again" button that resets to `input`.

---

## Dashboard

[src/components/Dashboard.tsx](../src/components/Dashboard.tsx)

Accessible from the NavBar at `/dashboard`. Reads all saved sessions from localStorage and visualises:
- Line chart — WPM over time
- Line chart — Accuracy over time
- Session history table (date, topic, WPM, accuracy, duration)

Uses Recharts. Sessions capped at 200 entries. Has a "Clear History" button.

---

## NavBar

[src/components/NavBar.tsx](../src/components/NavBar.tsx)

Persistent top bar with the app logo/name and navigation links (`Home`, `Dashboard`). Built with React Router `<Link>`.
