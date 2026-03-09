import { Link, useLocation } from 'react-router-dom';

export default function NavBar() {
  const location = useLocation();

  return (
    <nav
      style={{
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'var(--bg)',
      }}
      className="w-full"
    >
      <div className="max-w-[860px] mx-auto px-6 h-14 flex items-center justify-between">
        <Link
          to="/"
          style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--accent)' }}
          className="text-lg font-medium tracking-tight hover:opacity-80 transition-opacity"
        >
          typelearn
        </Link>

        <Link
          to={location.pathname === '/dashboard' ? '/' : '/dashboard'}
          style={{ color: 'var(--text-dim)', fontFamily: "'Inter', sans-serif" }}
          className="text-sm hover:text-white transition-colors"
        >
          {location.pathname === '/dashboard' ? 'practice' : 'dashboard'}
        </Link>
      </div>
    </nav>
  );
}
