import { useState } from 'react';
import type { Passage } from '../types';

interface PassageSelectorProps {
  passages: Passage[];
  onSelect: (passage: Passage) => void;
  onBack: () => void;
}

export default function PassageSelector({ passages, onSelect, onBack }: PassageSelectorProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const selectedPassage = passages.find(p => p.id === selected);

  return (
    <div className="w-full max-w-[860px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-dim)',
            fontFamily: "'Inter', sans-serif",
            cursor: 'pointer',
            fontSize: '0.9rem',
            padding: 0,
          }}
        >
          ← back
        </button>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', margin: 0 }}>
          Choose a passage to type
        </p>
      </div>

      <div className="flex flex-col gap-4 mb-8">
        {passages.map(passage => (
          <div
            key={passage.id}
            onClick={() => setSelected(passage.id)}
            style={{
              background: 'var(--surface)',
              border: `1px solid ${selected === passage.id ? 'var(--accent)' : 'var(--border)'}`,
              backgroundColor: selected === passage.id ? 'rgba(226,183,20,0.05)' : 'var(--surface)',
              borderRadius: '4px',
              padding: '1.25rem 1.5rem',
              cursor: 'pointer',
              transition: 'border-color 150ms ease, background-color 150ms ease',
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span
                style={{
                  background: 'var(--muted)',
                  color: 'var(--text-dim)',
                  borderRadius: '2px',
                  padding: '0.15rem 0.5rem',
                  fontSize: '0.75rem',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                {passage.wordCount} words
              </span>
              <span
                style={{
                  background: selected === passage.id ? 'var(--accent)' : 'var(--muted)',
                  color: selected === passage.id ? '#0e0e0e' : 'var(--text-dim)',
                  borderRadius: '2px',
                  padding: '0.15rem 0.5rem',
                  fontSize: '0.75rem',
                  fontFamily: "'Inter', sans-serif",
                  textTransform: 'capitalize',
                  transition: 'background 150ms ease, color 150ms ease',
                }}
              >
                {passage.difficulty}
              </span>
            </div>
            <p
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                color: 'var(--text-base)',
                fontSize: '0.9rem',
                lineHeight: 1.7,
                margin: 0,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {passage.text}
            </p>
          </div>
        ))}
      </div>

      <button
        onClick={() => selectedPassage && onSelect(selectedPassage)}
        disabled={!selected}
        style={{
          fontFamily: "'Inter', sans-serif",
          background: selected ? 'var(--accent)' : 'var(--muted)',
          color: '#0e0e0e',
          border: 'none',
          borderRadius: '4px',
          padding: '0.75rem 2rem',
          fontSize: '0.95rem',
          fontWeight: 600,
          cursor: selected ? 'pointer' : 'not-allowed',
          transition: 'background 150ms ease',
        }}
      >
        Start Typing
      </button>
    </div>
  );
}
