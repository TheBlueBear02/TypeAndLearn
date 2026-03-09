import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useLocalHistory } from '../hooks/useLocalHistory';
import { formatDate, formatTime } from '../lib/utils';

export default function Dashboard() {
  const { getAll, clear } = useLocalHistory();
  const history = useMemo(() => getAll(), []);

  if (history.length === 0) {
    return (
      <div className="w-full max-w-[860px] mx-auto py-20 text-center">
        <p style={{ color: 'var(--text-dim)', fontFamily: "'Inter', sans-serif", fontSize: '1rem' }}>
          Complete your first session to see progress.
        </p>
      </div>
    );
  }

  const chartData = history.map((s, i) => ({
    session: i + 1,
    wpm: s.wpm,
    accuracy: s.accuracy,
  }));

  const labelStyle: React.CSSProperties = {
    color: 'var(--text-dim)',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    fontFamily: "'Inter', sans-serif",
  };

  return (
    <div className="w-full max-w-[860px] mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <h2 style={{ color: 'var(--text-bright)', fontFamily: "'Inter', sans-serif", fontSize: '1.1rem', fontWeight: 500, margin: 0 }}>
          Progress
        </h2>
        <button
          onClick={() => { clear(); window.location.reload(); }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-dim)',
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.8rem',
            cursor: 'pointer',
            padding: 0,
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--incorrect)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-dim)')}
        >
          Clear history
        </button>
      </div>

      {/* Charts */}
      <div className="flex flex-col gap-10 mb-10">
        {/* WPM Chart */}
        <div>
          <p style={labelStyle}>WPM over sessions</p>
          <div style={{ height: 200, marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="session" stroke="var(--text-dim)" tick={{ fill: 'var(--text-dim)', fontSize: 11 }} />
                <YAxis stroke="var(--text-dim)" tick={{ fill: 'var(--text-dim)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4 }}
                  labelStyle={{ color: 'var(--text-dim)', fontSize: 11 }}
                  itemStyle={{ color: 'var(--accent)' }}
                />
                <Line
                  type="monotone"
                  dataKey="wpm"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: 'var(--accent)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Accuracy Chart */}
        <div>
          <p style={labelStyle}>Accuracy % over sessions</p>
          <div style={{ height: 200, marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="session" stroke="var(--text-dim)" tick={{ fill: 'var(--text-dim)', fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="var(--text-dim)" tick={{ fill: 'var(--text-dim)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4 }}
                  labelStyle={{ color: 'var(--text-dim)', fontSize: 11 }}
                  itemStyle={{ color: 'var(--accent)' }}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: 'var(--accent)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* History table */}
      <div>
        <p style={labelStyle}>Session history</p>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Date', 'Topic', 'WPM', 'Accuracy', 'Duration'].map(col => (
                <th
                  key={col}
                  style={{
                    textAlign: 'left',
                    color: 'var(--text-dim)',
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '0.75rem',
                    fontWeight: 400,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    padding: '0.5rem 0.75rem 0.75rem 0',
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...history].reverse().map(s => (
              <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ color: 'var(--text-dim)', fontFamily: "'Inter', sans-serif", fontSize: '0.85rem', padding: '0.75rem 0.75rem 0.75rem 0' }}>
                  {formatDate(s.timestamp)}
                </td>
                <td style={{ color: 'var(--text-base)', fontFamily: "'Inter', sans-serif", fontSize: '0.85rem', padding: '0.75rem 0.75rem 0.75rem 0', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {s.topic}
                </td>
                <td style={{ color: 'var(--accent)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.9rem', padding: '0.75rem 0.75rem 0.75rem 0' }}>
                  {s.wpm}
                </td>
                <td style={{ color: 'var(--text-base)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.9rem', padding: '0.75rem 0.75rem 0.75rem 0' }}>
                  {s.accuracy}%
                </td>
                <td style={{ color: 'var(--text-dim)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.9rem', padding: '0.75rem 0.75rem 0.75rem 0' }}>
                  {formatTime(s.durationSeconds)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
