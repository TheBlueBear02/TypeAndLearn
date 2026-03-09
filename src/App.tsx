import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import type { AISummary, Passage, SessionResult } from './types';
import NavBar from './components/NavBar';
import InputPanel from './components/InputPanel';
import PassageSelector from './components/PassageSelector';
import TypingArea from './components/TypingArea';
import ResultsScreen from './components/ResultsScreen';
import Dashboard from './components/Dashboard';
import { useLocalHistory } from './hooks/useLocalHistory';
import { generateId } from './lib/utils';

type AppScreen = 'input' | 'selecting' | 'typing' | 'results';

interface FinishState {
  wpm: number;
  accuracy: number;
  durationSeconds: number;
}

function HomePage() {
  const [screen, setScreen] = useState<AppScreen>('input');
  const [passages, setPassages] = useState<Passage[]>([]);
  const [selectedPassage, setSelectedPassage] = useState<Passage | null>(null);
  const [finishState, setFinishState] = useState<FinishState | null>(null);
  const [typingKey, setTypingKey] = useState(0);
  const { save } = useLocalHistory();

  const handlePassagesGenerated = (ps: Passage[]) => {
    setPassages(ps);
    setScreen('selecting');
  };

  const handlePassageSelected = (p: Passage) => {
    setSelectedPassage(p);
    setTypingKey(k => k + 1);
    setScreen('typing');
  };

  const handleFinish = (wpm: number, accuracy: number, durationSeconds: number) => {
    setFinishState({ wpm, accuracy, durationSeconds });
    setScreen('results');
  };

  const handleSummaryReady = (summary: AISummary) => {
    if (!selectedPassage || !finishState) return;
    const result: SessionResult = {
      id: generateId(),
      timestamp: Date.now(),
      passageId: selectedPassage.id,
      topic: selectedPassage.topic,
      wpm: finishState.wpm,
      accuracy: finishState.accuracy,
      durationSeconds: finishState.durationSeconds,
      summary,
    };
    save(result);
  };

  const handleTryAgain = () => {
    setTypingKey(k => k + 1);
    setScreen('typing');
  };

  const handleNewPassage = () => {
    setScreen('input');
    setPassages([]);
    setSelectedPassage(null);
    setFinishState(null);
  };

  return (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 1.5rem' }}>
      {screen === 'input' && (
        <InputPanel onPassagesGenerated={handlePassagesGenerated} />
      )}

      {screen === 'selecting' && (
        <PassageSelector
          passages={passages}
          onSelect={handlePassageSelected}
          onBack={() => setScreen('input')}
        />
      )}

      {screen === 'typing' && selectedPassage && (
        <TypingArea
          key={typingKey}
          passage={selectedPassage}
          onFinish={handleFinish}
        />
      )}

      {screen === 'results' && selectedPassage && finishState && (
        <ResultsScreen
          passage={selectedPassage}
          wpm={finishState.wpm}
          accuracy={finishState.accuracy}
          durationSeconds={finishState.durationSeconds}
          onTryAgain={handleTryAgain}
          onNewPassage={handleNewPassage}
          onSummaryReady={handleSummaryReady}
        />
      )}
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
        <NavBar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/dashboard"
            element={
              <main style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 1.5rem' }}>
                <Dashboard />
              </main>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
