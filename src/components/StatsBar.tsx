import { useEffect, useRef, useState } from 'react';
import { formatTime } from '../lib/utils';

interface StatsBarProps {
  wpm: number;
  accuracy: number;
  elapsedSeconds: number;
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const [pop, setPop] = useState(false);
  const prevRef = useRef(value);

  useEffect(() => {
    if (value !== prevRef.current) {
      setDisplay(value);
      setPop(true);
      prevRef.current = value;
      const t = setTimeout(() => setPop(false), 100);
      return () => clearTimeout(t);
    }
  }, [value]);

  return (
    <span
      style={{
        color: 'var(--text-bright)',
        display: 'inline-block',
        transform: pop ? 'scale(1.05)' : 'scale(1)',
        transition: 'transform 100ms ease',
      }}
      className="text-3xl font-semibold tabular-nums"
    >
      {display}
    </span>
  );
}

export default function StatsBar({ wpm, accuracy, elapsedSeconds }: StatsBarProps) {
  return (
    <div className="flex gap-8 mb-8">
      {[
        { label: 'WPM', value: <AnimatedNumber value={wpm} /> },
        { label: 'ACC', value: <><AnimatedNumber value={accuracy} /><span style={{ color: 'var(--text-dim)' }} className="text-lg">%</span></> },
        { label: 'TIME', value: <span style={{ color: 'var(--text-bright)' }} className="text-3xl font-semibold tabular-nums">{formatTime(elapsedSeconds)}</span> },
      ].map(({ label, value }) => (
        <div key={label} className="flex flex-col">
          <span style={{ color: 'var(--text-dim)' }} className="text-xs uppercase tracking-widest mb-1">
            {label}
          </span>
          <div className="flex items-baseline gap-0.5">{value}</div>
        </div>
      ))}
    </div>
  );
}
