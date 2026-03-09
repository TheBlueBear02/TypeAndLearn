import { useEffect, useRef, useState } from 'react';
import type { AISummary, Passage } from '../types';
import { generateSummary } from '../lib/openai';
import { formatTime } from '../lib/utils';

interface ResultsScreenProps {
  passage: Passage;
  wpm: number;
  accuracy: number;
  durationSeconds: number;
  onTryAgain: () => void;
  onNewPassage: () => void;
  onSummaryReady: (summary: AISummary) => void;
}

function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 800;
    const step = 16;
    const steps = duration / step;
    const increment = target / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(Math.round(start));
      }
    }, step);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <span style={{ color: 'var(--text-bright)' }} className="text-5xl font-semibold tabular-nums">
      {value}{suffix}
    </span>
  );
}

export default function ResultsScreen({
  passage,
  wpm,
  accuracy,
  durationSeconds,
  onTryAgain,
  onNewPassage,
  onSummaryReady,
}: ResultsScreenProps) {
  const [summary, setSummary] = useState<AISummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    generateSummary(passage.text)
      .then(s => {
        setSummary(s);
        setSummaryLoading(false);
        onSummaryReady(s);
      })
      .catch(() => {
        setSummaryLoading(false);
        setSummaryError(true);
      });
  }, []);

  return (
    <div className="w-full max-w-[860px] mx-auto">
      {/* Stats */}
      <div className="flex gap-12 mb-12">
        {[
          { label: 'WPM', node: <CountUp target={wpm} /> },
          { label: 'ACCURACY', node: <CountUp target={accuracy} suffix="%" /> },
          { label: 'TIME', node: <span style={{ color: 'var(--text-bright)' }} className="text-5xl font-semibold tabular-nums">{formatTime(durationSeconds)}</span> },
        ].map(({ label, node }) => (
          <div key={label} className="flex flex-col">
            <span style={{ color: 'var(--text-dim)' }} className="text-xs uppercase tracking-widest mb-2">
              {label}
            </span>
            {node}
          </div>
        ))}
      </div>

      {/* AI Summary */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          paddingTop: '2rem',
          marginBottom: '2.5rem',
        }}
      >
        <h3
          style={{
            color: 'var(--text-dim)',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            marginBottom: '1.5rem',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          AI Summary
        </h3>

        {summaryLoading && (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                style={{
                  height: '1rem',
                  background: 'var(--surface)',
                  borderRadius: '2px',
                  width: `${60 + i * 10}%`,
                  animation: 'pulse 1.5s ease-in-out infinite',
                }}
              />
            ))}
          </div>
        )}

        {summaryError && (
          <p style={{ color: 'var(--text-dim)', fontFamily: "'Inter', sans-serif" }}>
            Could not load summary.{' '}
            <button
              onClick={() => {
                fetchedRef.current = false;
                setSummaryLoading(true);
                setSummaryError(false);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent)',
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              Try again
            </button>
          </p>
        )}

        {summary && (
          <div className="flex flex-col gap-5">
            <div>
              <span
                style={{
                  color: 'var(--text-dim)',
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Key Concept
              </span>
              <p
                style={{
                  color: 'var(--text-base)',
                  fontFamily: "'Inter', sans-serif",
                  lineHeight: 1.6,
                  marginTop: '0.35rem',
                }}
              >
                {summary.keyConcept}
              </p>
            </div>

            <div>
              <span
                style={{
                  color: 'var(--text-dim)',
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Key Points
              </span>
              <ul style={{ marginTop: '0.35rem', paddingLeft: '1.25rem' }}>
                {summary.bulletPoints.map((pt, i) => (
                  <li
                    key={i}
                    style={{
                      color: 'var(--text-base)',
                      fontFamily: "'Inter', sans-serif",
                      lineHeight: 1.7,
                      marginBottom: '0.2rem',
                    }}
                  >
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{
                borderLeft: '3px solid var(--accent)',
                paddingLeft: '1rem',
                background: 'rgba(226,183,20,0.05)',
                borderRadius: '0 4px 4px 0',
                padding: '0.75rem 1rem',
              }}
            >
              <span
                style={{
                  color: 'var(--accent)',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontFamily: "'Inter', sans-serif",
                  display: 'block',
                  marginBottom: '0.3rem',
                }}
              >
                Exam Takeaway
              </span>
              <p
                style={{
                  color: 'var(--text-base)',
                  fontFamily: "'Inter', sans-serif",
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                {summary.examTakeaway}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={onTryAgain}
          style={{
            fontFamily: "'Inter', sans-serif",
            background: 'var(--accent)',
            color: '#0e0e0e',
            border: 'none',
            borderRadius: '4px',
            padding: '0.65rem 1.5rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Try Again
        </button>
        <button
          onClick={onNewPassage}
          style={{
            fontFamily: "'Inter', sans-serif",
            background: 'var(--surface)',
            color: 'var(--text-base)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            padding: '0.65rem 1.5rem',
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-base)')}
        >
          New Passage
        </button>
      </div>
    </div>
  );
}
