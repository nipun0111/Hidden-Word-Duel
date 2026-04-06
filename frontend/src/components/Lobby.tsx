import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface LobbyProps {
  onJoin: (username: string) => void;
  isQueued: boolean;
  onNavigate?: (view: string) => void;
}

export const Lobby: React.FC<LobbyProps> = ({ onJoin, isQueued, onNavigate }) => {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) onJoin(username.trim());
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f5f6f7', fontFamily: "'Inter', sans-serif" }}>
      {/* Top Nav */}
      <header style={{ 
        backgroundColor: '#f5f6f7', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '16px 24px', 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        zIndex: 50,
        borderBottom: '1px solid #dadddf'
      }}>
        <span style={{ fontSize: '20px', fontWeight: 900, color: '#2c2f30', letterSpacing: '-0.03em', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          WORD KINETIC
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="hidden md:flex" style={{ alignItems: 'center', gap: '24px' }}>
            <a style={{ color: '#0057bd', fontWeight: 700, fontSize: '14px', fontFamily: "'Plus Jakarta Sans', sans-serif", cursor: 'pointer' }}>Match</a>
            <a onClick={() => onNavigate?.('history')} style={{ color: '#2c2f30', fontWeight: 500, fontSize: '14px', fontFamily: "'Plus Jakarta Sans', sans-serif", cursor: 'pointer' }}>History</a>
            <a onClick={() => onNavigate?.('rules')} style={{ color: '#2c2f30', fontWeight: 500, fontSize: '14px', fontFamily: "'Plus Jakarta Sans', sans-serif", cursor: 'pointer' }}>Rules</a>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#e0e3e4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined" style={{ color: '#595c5d', fontSize: '20px' }}>person</span>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, paddingTop: '64px' }}>
        {/* Sidebar */}
        <aside className="hidden lg:flex" style={{ 
          flexDirection: 'column', 
          height: 'calc(100vh - 64px)', 
          width: '256px', 
          backgroundColor: '#eff1f2', 
          padding: '16px', 
          gap: '8px',
          position: 'sticky',
          top: '64px',
          flexShrink: 0,
        }}>
          <div style={{ padding: '16px 8px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              {isQueued ? 'Matchmaking' : 'Lobby'}
            </h3>
            <p style={{ fontSize: '12px', color: '#595c5d', marginTop: '4px' }}>Find a match to play</p>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            <a href="#" style={{ 
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
              backgroundColor: '#0057bd', color: 'white', borderRadius: '8px',
              fontSize: '14px', fontWeight: 500, textDecoration: 'none',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>sports_esports</span> Match
            </a>
            <a onClick={() => onNavigate?.('history')} style={{ 
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
              color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>history</span> History
            </a>
            <a onClick={() => onNavigate?.('rules')} style={{ 
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
              color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>menu_book</span> Rules
            </a>
          </nav>
          <button style={{
            width: '100%', padding: '12px', backgroundColor: 'white', color: '#0057bd',
            fontWeight: 700, borderRadius: '12px', border: '1px solid rgba(0,87,189,0.1)',
            fontSize: '14px', cursor: 'pointer',
          }}>
            Invite Friend
          </button>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '640px', margin: '0 auto' }}>

            {!isQueued ? (
              <>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                  <h1 style={{ 
                    fontSize: '48px', fontWeight: 800, color: '#2c2f30', 
                    letterSpacing: '-0.04em', marginBottom: '12px',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}>
                    WORD KINETIC
                  </h1>
                  <p style={{ color: '#595c5d', fontSize: '16px', lineHeight: 1.6 }}>
                    A real-time multiplayer word guessing duel.{' '}
                    <span style={{ color: '#0057bd', fontWeight: 600 }}>First to guess wins the round!</span>
                  </p>
                </div>

                <div style={{ 
                  backgroundColor: '#ffffff', borderRadius: '16px', padding: '32px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e6e8ea',
                }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#2c2f30', marginBottom: '24px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    Enter the Arena
                  </h2>
                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ position: 'relative' }}>
                      <span className="material-symbols-outlined" style={{ 
                        color: '#757778', position: 'absolute', left: '16px', top: '50%', 
                        transform: 'translateY(-50%)', fontSize: '20px',
                      }}>badge</span>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter your username..."
                        required
                        maxLength={20}
                        style={{
                          width: '100%', paddingLeft: '48px', paddingRight: '16px', paddingTop: '16px', paddingBottom: '16px',
                          backgroundColor: '#eff1f2', borderRadius: '12px', border: 'none', outline: 'none',
                          color: '#2c2f30', fontSize: '16px', fontWeight: 500, fontFamily: "'Inter', sans-serif",
                        }}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!username.trim()}
                      style={{
                        width: '100%', padding: '16px', backgroundColor: '#0057bd', color: 'white',
                        fontWeight: 700, fontSize: '16px', borderRadius: '12px', border: 'none',
                        cursor: username.trim() ? 'pointer' : 'not-allowed',
                        opacity: username.trim() ? 1 : 0.4,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        boxShadow: '0 4px 12px rgba(0,87,189,0.25)',
                        fontFamily: "'Inter', sans-serif",
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>sports_esports</span>
                      FIND MATCH
                    </button>
                  </form>
                </div>
              </>
            ) : (
              // Waiting / Matchmaking screen
              <>
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    width: '96px', height: '96px', borderRadius: '50%',
                    backgroundColor: 'rgba(110,159,255,0.2)', position: 'relative', marginBottom: '24px',
                  }}>
                    <div style={{
                      position: 'absolute', inset: 0, borderRadius: '50%',
                      border: '4px solid #0057bd', borderTopColor: 'transparent',
                      animation: 'spin 1s linear infinite', opacity: 0.4,
                    }}></div>
                    <span className="material-symbols-outlined" style={{ color: '#0057bd', fontSize: '48px' }}>travel_explore</span>
                  </div>
                  <h1 style={{
                    fontSize: '40px', fontWeight: 800, color: '#2c2f30',
                    letterSpacing: '-0.04em', marginBottom: '12px',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}>
                    Waiting for Opponent...
                  </h1>
                  <p style={{ color: '#595c5d', fontSize: '16px', maxWidth: '400px', margin: '0 auto' }}>
                    Searching for a challenger with a similar score. Usually takes less than 30 seconds.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', width: '100%' }}>
                  {/* Player One Card */}
                  <div style={{
                    backgroundColor: '#ffffff', borderRadius: '16px', padding: '32px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e6e8ea',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative',
                  }}>
                    <span style={{
                      position: 'absolute', top: '12px', right: '12px',
                      backgroundColor: '#69f6b8', color: '#005a3c',
                      fontSize: '11px', fontWeight: 700, padding: '4px 12px',
                      borderRadius: '999px', textTransform: 'uppercase', letterSpacing: '0.05em',
                    }}>Ready</span>
                    <div style={{
                      width: '80px', height: '80px', borderRadius: '16px',
                      backgroundColor: '#e6e8ea', marginBottom: '20px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span className="material-symbols-outlined" style={{ color: '#0057bd', fontSize: '40px' }}>person</span>
                    </div>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: '4px' }}>
                      {username}
                    </h3>
                    <span style={{ color: '#0057bd', fontWeight: 600, fontSize: '14px' }}>YOU</span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', width: '100%', marginTop: '32px' }}>
                      <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#006947' }}></div>
                      <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#006947' }}></div>
                      <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#006947' }}></div>
                    </div>
                  </div>

                  {/* Player Two Card */}
                  <div style={{
                    backgroundColor: '#eff1f2', borderRadius: '16px', padding: '32px',
                    border: '2px dashed rgba(171,173,174,0.5)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <div style={{
                      width: '80px', height: '80px', borderRadius: '16px',
                      backgroundColor: '#dadddf', marginBottom: '20px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span className="material-symbols-outlined" style={{ color: '#757778', fontSize: '40px' }}>question_mark</span>
                    </div>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#595c5d', fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: '8px' }}>
                      Player Two
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#815100', animation: 'pulse 2s infinite' }}></span>
                      <span style={{ fontSize: '14px', color: '#595c5d' }}>Connecting...</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', width: '100%', marginTop: '32px', opacity: 0.3 }}>
                      <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#abadae' }}></div>
                      <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#abadae' }}></div>
                      <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#abadae' }}></div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
                  <button
                    onClick={() => window.location.reload()}
                    style={{
                      padding: '14px 40px', backgroundColor: '#0057bd', color: 'white',
                      fontWeight: 700, fontSize: '16px', borderRadius: '12px', border: 'none',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                      boxShadow: '0 4px 12px rgba(0,87,189,0.2)',
                    }}
                  >
                    Cancel Matchmaking
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '32px', color: '#595c5d' }}>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '18px', fontWeight: 700, color: '#2c2f30' }}>1,248</p>
                      <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Players Online</p>
                    </div>
                    <div style={{ width: '1px', height: '32px', backgroundColor: '#dadddf' }}></div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '18px', fontWeight: 700, color: '#2c2f30' }}>14s</p>
                      <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Avg. Wait</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </main>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
};
