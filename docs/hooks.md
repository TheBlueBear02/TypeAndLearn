# Custom Hooks

All hooks live in [src/hooks/](../src/hooks/).

---

## useTypingEngine

[src/hooks/useTypingEngine.ts](../src/hooks/useTypingEngine.ts)

The core of the app. Encapsulates all typing session mechanics.

### State it manages

| State | Description |
|-------|-------------|
| `charStates` | Array marking each character as `untyped \| correct \| incorrect` |
| `currentIndex` | Cursor position in the passage |
| `status` | `idle \| running \| finished` |
| `wpm` | Live words per minute |
| `accuracy` | Live accuracy percentage |
| `elapsedTime` | Seconds since first keystroke |

### Metric formulas

```
WPM      = (correct_characters / 5) / elapsed_minutes
Accuracy = (correct_keystrokes / total_keystrokes) * 100
```

### Key behaviour

- Status becomes `running` on first keystroke, `finished` when all characters are typed
- A 1-second interval updates `elapsedTime` and recalculates `wpm` while running
- Exposes a `reset()` function to restart with the same passage
- Accepts the passage string as its only input

---

## useLocalHistory

[src/hooks/useLocalHistory.ts](../src/hooks/useLocalHistory.ts)

Thin wrapper around `localStorage` for persisting session results across page refreshes.

### API

| Function | Description |
|----------|-------------|
| `history` | Array of `SessionResult` objects (newest first) |
| `saveSession(result)` | Appends a result; trims list to max 200 |
| `clearHistory()` | Deletes all saved sessions |

Storage key: `typeandlearn_history`. Serialises/deserialises JSON automatically.
