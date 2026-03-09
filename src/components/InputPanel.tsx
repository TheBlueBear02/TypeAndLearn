import { useRef, useState } from 'react';
import type { Difficulty, Discipline } from '../types';
import { extractTextFromFile } from '../lib/fileParser';
import { generatePassages } from '../lib/openai';
import type { Passage } from '../types';

interface InputPanelProps {
  onPassagesGenerated: (passages: Passage[]) => void;
}

const DIFFICULTIES: Difficulty[] = ['beginner', 'intermediate', 'advanced'];
const DISCIPLINES: { value: Discipline; label: string }[] = [
  { value: 'general', label: 'General' },
  { value: 'sciences', label: 'Sciences' },
  { value: 'humanities', label: 'Humanities' },
  { value: 'law', label: 'Law' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'economics', label: 'Economics' },
];

export default function InputPanel({ onPassagesGenerated }: InputPanelProps) {
  const [mode, setMode] = useState<'upload' | 'topic'>('topic');
  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');
  const [discipline, setDiscipline] = useState<Discipline>('general');
  const [topic, setTopic] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dots, setDots] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dotsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startDots = () => {
    let count = 0;
    dotsIntervalRef.current = setInterval(() => {
      count = (count + 1) % 4;
      setDots('.'.repeat(count));
    }, 400);
  };

  const stopDots = () => {
    if (dotsIntervalRef.current) clearInterval(dotsIntervalRef.current);
    setDots('');
  };

  const handleFile = (f: File) => {
    setFile(f);
    setError(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  };

  const handleGenerate = async () => {
    setError(null);
    setIsLoading(true);
    startDots();

    try {
      let sourceText: string | undefined;

      if (mode === 'upload' && file) {
        sourceText = await extractTextFromFile(file);
      } else if (mode === 'topic' && !topic.trim()) {
        setError('Please enter a topic.');
        return;
      }

      let passages = await generatePassages({
        sourceText,
        topic: mode === 'topic' ? topic.trim() : undefined,
        difficulty,
        discipline,
        count: 3,
      });

      // Retry once if we got fewer than 1 valid passage
      if (passages.length === 0) {
        passages = await generatePassages({
          sourceText,
          topic: mode === 'topic' ? topic.trim() : undefined,
          difficulty,
          discipline,
          count: 3,
        });
      }

      if (passages.length === 0) {
        setError('Could not generate passages. Please try again.');
        return;
      }

      onPassagesGenerated(passages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setIsLoading(false);
      stopDots();
    }
  };

  return (
    <div className="w-full max-w-[860px] mx-auto">
      {/* Mode tabs */}
      <div className="flex gap-0 mb-8" style={{ borderBottom: '1px solid var(--border)' }}>
        {(['topic', 'upload'] as const).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setError(null); }}
            style={{
              fontFamily: "'Inter', sans-serif",
              color: mode === m ? 'var(--accent)' : 'var(--text-dim)',
              background: 'none',
              border: 'none',
              borderBottom: mode === m ? '2px solid var(--accent)' : '2px solid transparent',
              padding: '0.75rem 1.25rem',
              cursor: 'pointer',
              fontSize: '0.9rem',
              marginBottom: '-1px',
            }}
          >
            {m === 'topic' ? 'Enter Topic' : 'Upload File'}
          </button>
        ))}
      </div>

      {mode === 'topic' && (
        <div className="mb-6">
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleGenerate(); }}
            placeholder='e.g. "Keynesian economics" or "Organic chemistry — reaction mechanisms"'
            style={{
              fontFamily: "'Inter', sans-serif",
              background: 'none',
              border: 'none',
              borderBottom: '1px solid var(--border)',
              color: 'var(--text-base)',
              width: '100%',
              padding: '0.5rem 0',
              fontSize: '1rem',
              outline: 'none',
            }}
            onFocus={e => (e.currentTarget.style.borderBottomColor = 'var(--accent)')}
            onBlur={e => (e.currentTarget.style.borderBottomColor = 'var(--border)')}
          />

          {/* Discipline select */}
          <div className="mt-6">
            <label style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Discipline
            </label>
            <select
              value={discipline}
              onChange={e => setDiscipline(e.target.value as Discipline)}
              style={{
                display: 'block',
                marginTop: '0.5rem',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-base)',
                padding: '0.5rem 0.75rem',
                borderRadius: '4px',
                fontFamily: "'Inter', sans-serif",
                fontSize: '0.9rem',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {DISCIPLINES.map(d => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {mode === 'upload' && (
        <div className="mb-6">
          <div
            onDrop={handleDrop}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${isDragging ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: '4px',
              padding: '3rem 2rem',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'border-color 150ms ease',
            }}
          >
            {file ? (
              <div>
                <p style={{ color: 'var(--text-bright)', margin: 0 }}>{file.name}</p>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            ) : (
              <div>
                <p style={{ color: 'var(--text-dim)', margin: 0 }}>
                  Drop a PDF or DOCX here, or click to browse
                </p>
                <p style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '0.5rem 0 0' }}>
                  PDF · DOCX supported
                </p>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            style={{ display: 'none' }}
            onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
          />
        </div>
      )}

      {/* Difficulty */}
      <div className="mb-8">
        <label style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Difficulty
        </label>
        <div className="flex gap-2 mt-2">
          {DIFFICULTIES.map(d => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              style={{
                fontFamily: "'Inter', sans-serif",
                background: difficulty === d ? 'var(--accent)' : 'var(--surface)',
                color: difficulty === d ? '#0e0e0e' : 'var(--text-dim)',
                border: '1px solid ' + (difficulty === d ? 'var(--accent)' : 'var(--border)'),
                borderRadius: '4px',
                padding: '0.4rem 1rem',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: difficulty === d ? 600 : 400,
                transition: 'all 150ms ease',
              }}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p style={{ color: 'var(--incorrect)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          {error}{' '}
          <button
            onClick={handleGenerate}
            style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline', fontFamily: "'Inter', sans-serif", padding: 0 }}
          >
            Try again
          </button>
        </p>
      )}

      <button
        onClick={handleGenerate}
        disabled={isLoading || (mode === 'upload' && !file)}
        style={{
          fontFamily: "'Inter', sans-serif",
          background: isLoading || (mode === 'upload' && !file) ? 'var(--muted)' : 'var(--accent)',
          color: '#0e0e0e',
          border: 'none',
          borderRadius: '4px',
          padding: '0.75rem 2rem',
          fontSize: '0.95rem',
          fontWeight: 600,
          cursor: isLoading || (mode === 'upload' && !file) ? 'not-allowed' : 'pointer',
          transition: 'background 150ms ease',
          minWidth: '180px',
        }}
      >
        {isLoading ? `Generating${dots}` : 'Generate Passages'}
      </button>
    </div>
  );
}
