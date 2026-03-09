import { useEffect, useRef, useState } from 'react';
import type { Passage } from '../types';
import { useTypingEngine } from '../hooks/useTypingEngine';
import StatsBar from './StatsBar';

interface TypingAreaProps {
  passage: Passage;
  onFinish: (wpm: number, accuracy: number, durationSeconds: number) => void;
}

function getCharClass(status: 'untyped' | 'correct' | 'incorrect', isCurrent: boolean): React.CSSProperties {
  const base: React.CSSProperties = {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 'clamp(1.1rem, 2vw, 1.5rem)',
    lineHeight: 2.4,
    transition: 'color 75ms ease',
    position: 'relative',
  };

  if (isCurrent) return { ...base, color: 'var(--text-bright)' };
  if (status === 'correct') return { ...base, color: 'var(--correct)' };
  if (status === 'incorrect') return {
    ...base,
    color: 'var(--incorrect)',
    textDecoration: 'underline',
    textDecorationColor: 'var(--incorrect)',
  };
  return { ...base, color: 'var(--text-dim)' };
}

export default function TypingArea({ passage, onFinish }: TypingAreaProps) {
  const {
    charStates,
    currentIndex,
    status,
    wpm,
    accuracy,
    elapsedSeconds,
    handleKeyPress,
    reset,
  } = useTypingEngine(passage.text);

  const inputRef = useRef<HTMLInputElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const passageRef = useRef<HTMLDivElement>(null);
  const [capsLock, setCapsLock] = useState(false);
  const [tabHeld, setTabHeld] = useState(false);

  // Auto-focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Scroll current char into view
  useEffect(() => {
    const el = charRefs.current[currentIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [currentIndex]);

  // Notify parent when finished
  useEffect(() => {
    if (status === 'finished') {
      onFinish(wpm, accuracy, elapsedSeconds);
    }
  }, [status]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Detect Caps Lock
    setCapsLock(e.getModifierState('CapsLock'));

    // Prevent Tab from moving focus
    if (e.key === 'Tab') {
      e.preventDefault();
      setTabHeld(true);
      return;
    }

    // Tab + Enter = restart
    if (tabHeld && e.key === 'Enter') {
      e.preventDefault();
      reset();
      setTabHeld(false);
      return;
    }

    setTabHeld(false);
    handleKeyPress(e.key);
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') setTabHeld(false);
    setCapsLock(e.getModifierState('CapsLock'));
  };

  return (
    <div
      className="w-full max-w-[860px] mx-auto"
      onClick={() => inputRef.current?.focus()}
    >
      <StatsBar wpm={wpm} accuracy={accuracy} elapsedSeconds={elapsedSeconds} />

      {/* Passage display */}
      <div
        ref={passageRef}
        style={{
          position: 'relative',
          maxHeight: 'calc(2.4em * 3 * clamp(1.1rem, 2vw, 1.5rem) / 1rem)',
          overflow: 'hidden',
          userSelect: 'none',
          cursor: 'text',
          lineHeight: 2.4,
        }}
      >
        {charStates.map((cs, i) => (
          <span
            key={i}
            ref={el => { charRefs.current[i] = el; }}
            style={getCharClass(cs.status, i === currentIndex)}
          >
            {/* Blinking caret before current char */}
            {i === currentIndex && (
              <span
                style={{
                  position: 'absolute',
                  left: '-1px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '2px',
                  height: '1.8em',
                  background: 'var(--cursor)',
                  borderRadius: '1px',
                  opacity: 0.9,
                  animation: 'blink 1.1s step-start infinite',
                  transition: 'left 50ms ease',
                }}
                className="animate-blink"
              />
            )}
            {cs.char === ' ' ? '\u00A0' : cs.char}
          </span>
        ))}
      </div>

      {/* Invisible input */}
      <input
        ref={inputRef}
        style={{
          opacity: 0,
          position: 'absolute',
          zIndex: -10,
          width: 0,
          height: 0,
          border: 'none',
          outline: 'none',
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onPaste={e => e.preventDefault()}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        readOnly={status === 'finished'}
      />

      {/* Caps Lock warning */}
      {capsLock && (
        <p
          style={{
            color: 'var(--incorrect)',
            fontSize: '0.8rem',
            marginTop: '1rem',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          CAPS LOCK ON
        </p>
      )}

      {/* Restart hint */}
      <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: '1.5rem', fontFamily: "'Inter', sans-serif" }}>
        tab + enter to restart
      </p>
    </div>
  );
}
