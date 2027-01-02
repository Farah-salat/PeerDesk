import { useState } from 'react';
import './App.css';
import { AuthPage } from './pages/AuthPage';
import { BrowsePage } from './pages/BrowsePage';
import { DashboardPage } from './pages/DashboardPage';
import { SessionDetailPage } from './pages/SessionDetailPage';
import type { User } from './types';


type Screen = 'browse' | 'detail' | 'dashboard' | 'auth';

export function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('peerdesk_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('peerdesk_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [screen, setScreen] = useState<Screen>('browse');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  function handleAuthSuccess(newToken: string, newUser: User) {
    localStorage.setItem('peerdesk_token', newToken);
    localStorage.setItem('peerdesk_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setScreen('dashboard');
  }

  function handleLogout() {
    localStorage.removeItem('peerdesk_token');
    localStorage.removeItem('peerdesk_user');
    setToken(null);
    setUser(null);
    setScreen('browse');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => setScreen('browse')}>
          PeerDesk
        </button>
        <nav className="nav-links">
          <button
            type="button"
            className={screen === 'browse' ? 'active' : ''}
            onClick={() => setScreen('browse')}
          >
            Browse
          </button>
          {user && (
            <button
              type="button"
              className={screen === 'dashboard' ? 'active' : ''}
              onClick={() => setScreen('dashboard')}
            >
              Dashboard
            </button>
          )}
          {user ? (
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <button
              type="button"
              className={screen === 'auth' ? 'active' : ''}
              onClick={() => setScreen('auth')}
            >
              Sign In
            </button>
          )}
        </nav>
      </header>

      <main className="container">
        {screen === 'browse' && (
          <BrowsePage
            onSelectSession={(id) => {
              setSelectedSessionId(id);
              setScreen('detail');
            }}
          />
        )}

        {screen === 'detail' && selectedSessionId && (
          <SessionDetailPage
            sessionId={selectedSessionId}
            token={token}
            user={user}
            onBack={() => setScreen('browse')}
            onBooked={() => setScreen('dashboard')}
            onNeedLogin={() => setScreen('auth')}
          />
        )}

        {screen === 'auth' && <AuthPage onSuccess={handleAuthSuccess} />}

        {screen === 'dashboard' && token && user && (
          <DashboardPage token={token} user={user} />
        )}
      </main>
    </div>
  );
}

export default App;
