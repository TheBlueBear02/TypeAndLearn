import { useState, useEffect, useRef, useCallback } from 'react';
import type { CharState, TypingStatus } from '../types';

interface UseTypingEngineReturn {
  charStates: CharState[];
  currentIndex: number;
  status: TypingStatus;
  wpm: number;
  accuracy: number;
  elapsedSeconds: number;
  correctKeystrokes: number;
  totalKeystrokes: number;
  handleKeyPress: (key: string) => void;
  reset: () => void;
}

export function useTypingEngine(passage: string): UseTypingEngineReturn {
  const [charStates, setCharStates] = useState<CharState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<TypingStatus>('idle');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setCharStates(passage.split('').map(char => ({ char, status: 'untyped' })));
    setCurrentIndex(0);
    setStatus('idle');
    setStartTime(null);
    setElapsedSeconds(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
  }, [passage]);

  useEffect(() => {
    if (status === 'running') {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  const wpm = useCallback((): number => {
    if (!startTime || elapsedSeconds === 0) return 0;
    const minutes = elapsedSeconds / 60;
    const correctChars = charStates.filter(c => c.status === 'correct').length;
    return Math.round(correctChars / 5 / minutes);
  }, [startTime, elapsedSeconds, charStates]);

  const accuracy = useCallback((): number => {
    if (totalKeystrokes === 0) return 100;
    return Math.round((correctKeystrokes / totalKeystrokes) * 100);
  }, [totalKeystrokes, correctKeystrokes]);

  const handleKeyPress = useCallback(
    (key: string) => {
      if (status === 'finished') return;

      if (status === 'idle') {
        setStatus('running');
        setStartTime(Date.now());
      }

      if (key === 'Backspace') {
        if (currentIndex === 0) return;
        const newIndex = currentIndex - 1;
        setCurrentIndex(newIndex);
        setCharStates(prev => {
          const next = [...prev];
          next[newIndex] = { ...next[newIndex], status: 'untyped' };
          return next;
        });
        return;
      }

      if (key.length !== 1) return;

      const expected = passage[currentIndex];
      const isCorrect = key === expected;

      setTotalKeystrokes(prev => prev + 1);
      if (isCorrect) setCorrectKeystrokes(prev => prev + 1);

      setCharStates(prev => {
        const next = [...prev];
        next[currentIndex] = {
          ...next[currentIndex],
          status: isCorrect ? 'correct' : 'incorrect',
        };
        return next;
      });

      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);

      if (nextIndex >= passage.length) {
        setStatus('finished');
      }
    },
    [status, currentIndex, passage]
  );

  const reset = useCallback(() => {
    setCharStates(passage.split('').map(char => ({ char, status: 'untyped' })));
    setCurrentIndex(0);
    setStatus('idle');
    setStartTime(null);
    setElapsedSeconds(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
  }, [passage]);

  return {
    charStates,
    currentIndex,
    status,
    wpm: wpm(),
    accuracy: accuracy(),
    elapsedSeconds,
    correctKeystrokes,
    totalKeystrokes,
    handleKeyPress,
    reset,
  };
}
