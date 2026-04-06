import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MatchState } from '../hooks/useGame';

interface GameBoardProps {
  matchState: MatchState;
  sendGuess: (guess: string) => void;
  playerId: string;
  opponent: string;
  error: string | null;
}

const TICK = 15;

export const GameBoard: React.FC<GameBoardProps> = ({ matchState, sendGuess, playerId, opponent, error }) => {
  const [guess, setGuess] = useState('');
  const [timeLeft, setTimeLeft] = useState(TICK);
  const [hasGuessed, setHasGuessed] = useState(false);
  const [log, setLog] = useState<string[]>([`Round ${matchState.roundNumber} started`]);

  const me = matchState.player1.id === playerId ? matchState.player1 : matchState.player2;
  const opp = matchState.player1.id === playerId ? matchState.player2 : matchState.player1;

  useEffect(() => {
    setTimeLeft(TICK);
    setHasGuessed(false);
    setLog(prev => [`Tick — new letter revealed`, ...prev].slice(0, 10));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(matchState.revealedTiles)]);

  useEffect(() => {
    if (matchState.status !== 'ONGOING' || timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft(n => n - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, matchState.status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || hasGuessed || matchState.status !== 'ONGOING') return;
    sendGuess(guess.trim());
    setLog(prev => [`You guessed: ${guess.trim().toUpperCase()}`, ...prev].slice(0, 10));
    setGuess('');
    setHasGuessed(true);
  };

  const danger = timeLeft <= 3;
  const circumference = 2 * Math.PI * 58;
  const dashOffset = circumference * (1 - timeLeft / TICK);

  const winnerId = matchState.player1.score > matchState.player2.score
    ? matchState.player1.id
    : matchState.player2.score > matchState.player1.score
    ? matchState.player2.id
    : null;
  const iWon = winnerId === playerId;
  const isDraw = winnerId === null;

  // Shared UI pieces
  const Sidebar = () => (
    <aside className="hidden lg:flex" style={{
      flexDirection: 'column', height: 'calc(100vh - 64px)', width: '256px',
      backgroundColor: '#eff1f2', padding: '16px', gap: '8px',
      position: 'sticky', top: '64px', flexShrink: 0,
    }}>
      <div style={{ padding: '16px 8px' }}>
        <p style={{ fontSize: '18px', fontWeight: 700, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Current Match</p>
        <p style={{ fontSize: '12px', color: '#595c5d', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '4px' }}>
          {me.username} vs {opponent}
        </p>
      </div>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: '#0057bd', color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: 500, textDecoration: 'none' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>leaderboard</span> Match
        </a>
        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, textDecoration: 'none' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>history</span> History
        </a>
        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, textDecoration: 'none' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>menu_book</span> Rules
        </a>
      </nav>
      <button style={{ width: '100%', padding: '12px', backgroundColor: '#0057bd', color: 'white', fontWeight: 600, borderRadius: '12px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>group_add</span> Invite Friend
      </button>
    </aside>
  );

  const RightPanel = () => (
    <aside className="hidden xl:flex" style={{
      flexDirection: 'column', width: '288px', backgroundColor: '#f5f6f7',
      padding: '48px 24px', gap: '32px', borderLeft: '1px solid #dadddf',
      position: 'sticky', top: '64px', height: 'calc(100vh - 64px)', flexShrink: 0,
    }}>
      <div>
        <h4 style={{ color: '#595c5d', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '20px' }}>Scoreboard</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ backgroundColor: '#ffffff', padding: '16px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: '4px solid #0057bd' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#6e9fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ color: 'white', fontSize: '18px', fontVariationSettings: "'FILL' 1" }}>person</span>
              </div>
              <div>
                <p style={{ fontSize: '11px', fontWeight: 700, color: '#595c5d' }}>Player 1 (You)</p>
                <p style={{ fontSize: '18px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{me.username}</p>
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: 800, color: '#0057bd', fontFamily: "'Plus Jakarta Sans'" }}>{me.score}</p>
          </div>
          <div style={{ backgroundColor: '#eff1f2', padding: '16px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', opacity: 0.8 }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#dadddf', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ color: '#595c5d', fontSize: '18px' }}>person</span>
              </div>
              <div>
                <p style={{ fontSize: '11px', fontWeight: 700, color: '#595c5d' }}>Player 2</p>
                <p style={{ fontSize: '18px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{opponent}</p>
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{opp.score}</p>
          </div>
        </div>
      </div>
      <div>
        <h4 style={{ color: '#595c5d', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Match Log</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {log.map((entry, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', marginTop: '6px', flexShrink: 0, backgroundColor: i === 0 ? '#006947' : '#dadddf' }}></div>
              <p style={{ fontSize: '13px', color: '#595c5d', lineHeight: '1.4' }}>{entry}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f5f6f7', fontFamily: "'Inter', sans-serif" }}>
      {/* Top Nav */}
      <header style={{
        backgroundColor: '#f5f6f7', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', padding: '16px 24px', position: 'fixed',
        top: 0, left: 0, right: 0, zIndex: 50, borderBottom: '1px solid #dadddf',
      }}>
        <span style={{ fontSize: '20px', fontWeight: 900, color: '#2c2f30', letterSpacing: '-0.03em', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          WORD KINETIC
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <span style={{ fontWeight: 700, color: '#0057bd', fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '14px' }}>
            Score: {me.score}
          </span>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e0e3e4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined" style={{ color: '#595c5d', fontSize: '18px' }}>person</span>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, paddingTop: '64px' }}>
        <Sidebar />

        {/* Main Game Canvas */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 48px', gap: '40px', backgroundColor: '#f5f6f7' }}>
          
          {matchState.status === 'COMPLETED' ? (
            // ── MATCH END ──
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '100%', maxWidth: '800px' }}>
              <section style={{ marginBottom: '40px' }}>
                <h1 style={{ fontSize: '48px', fontWeight: 800, color: '#2c2f30', letterSpacing: '-0.04em', marginBottom: '8px', fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1.1 }}>
                  MATCH COMPLETE: <span style={{ color: '#0057bd' }}>
                    {isDraw ? 'DRAW!' : iWon ? `${me.username.toUpperCase()} WINS!` : `${opponent.toUpperCase()} WINS!`}
                  </span>
                </h1>
                <p style={{ color: '#595c5d', fontSize: '16px' }}>The kinetic energy was high, but the vocabulary was higher.</p>
              </section>

              <div style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: '24px', marginBottom: '40px' }}>
                {/* Scoreboard Card */}
                <div style={{ backgroundColor: '#ffffff', padding: '32px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: '16px', right: '16px', opacity: 0.1 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '80px' }}>trophy</span>
                  </div>
                  <h3 style={{ color: '#595c5d', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px', fontWeight: 700, marginBottom: '32px' }}>Final Scoreboard</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '48px', width: '100%', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#6e9fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', outline: '4px solid rgba(0,87,189,0.1)' }}>
                        <span style={{ fontSize: '20px', fontWeight: 700, color: 'white' }}>{me.username.slice(0, 2).toUpperCase()}</span>
                      </div>
                      <span style={{ fontSize: '48px', fontWeight: 900, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{me.score}</span>
                      {iWon && <span style={{ color: '#006947', fontWeight: 700, fontSize: '13px', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}><span className="material-symbols-outlined" style={{ fontSize: '14px', fontVariationSettings: "'FILL' 1" }}>check_circle</span> Winner</span>}
                      {!iWon && !isDraw && <span style={{ color: '#595c5d', fontWeight: 700, fontSize: '13px', marginTop: '8px' }}>Runner up</span>}
                    </div>
                    <div style={{ height: '96px', width: '1px', backgroundColor: '#dadddf' }}></div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: iWon ? 0.6 : 1 }}>
                      <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#dadddf', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                        <span style={{ fontSize: '20px', fontWeight: 700, color: '#595c5d' }}>{opponent.slice(0, 2).toUpperCase()}</span>
                      </div>
                      <span style={{ fontSize: '48px', fontWeight: 900, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{opp.score}</span>
                      {!iWon && !isDraw && <span style={{ color: '#006947', fontWeight: 700, fontSize: '13px', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}><span className="material-symbols-outlined" style={{ fontSize: '14px', fontVariationSettings: "'FILL' 1" }}>check_circle</span> Winner</span>}
                      {(iWon || isDraw) && <span style={{ color: '#595c5d', fontWeight: 700, fontSize: '13px', marginTop: '8px' }}>{isDraw ? 'Draw' : 'Runner up'}</span>}
                    </div>
                  </div>
                </div>

                {/* Word Reveal */}
                <div style={{ backgroundColor: '#eff1f2', padding: '32px', borderRadius: '16px' }}>
                  <h3 style={{ color: '#595c5d', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px', fontWeight: 700, marginBottom: '24px' }}>The Hidden Word Was</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
                    {matchState.word.split('').map((char, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                        style={{ width: '56px', height: '72px', backgroundColor: '#ffffff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '4px solid #69f6b8', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                        <span style={{ fontSize: '28px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{char}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <button onClick={() => window.location.reload()} style={{ padding: '16px 40px', backgroundColor: '#0057bd', color: 'white', borderRadius: '12px', fontWeight: 700, fontSize: '16px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 4px 12px rgba(0,87,189,0.2)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>replay</span> REMATCH
                </button>
                <button onClick={() => window.location.reload()} style={{ padding: '16px 40px', border: '2px solid rgba(171,173,174,0.3)', backgroundColor: 'transparent', color: '#2c2f30', borderRadius: '12px', fontWeight: 700, fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>door_open</span> BACK TO LOBBY
                </button>
              </div>
            </motion.div>
          ) : (
            // ── ACTIVE GAME ──
            <>
              {/* Timer Ring */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <div style={{ position: 'relative', width: '128px', height: '128px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 128 128">
                    <circle cx="64" cy="64" r="58" fill="transparent" stroke="#e0e3e4" strokeWidth="8" />
                    <circle cx="64" cy="64" r="58" fill="transparent" stroke={danger ? '#b31b25' : '#815100'} strokeWidth="8"
                      strokeDasharray={circumference} strokeDashoffset={dashOffset}
                      style={{ transition: 'stroke-dashoffset 1s linear' }} />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '32px', fontWeight: 900, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{timeLeft}</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '-0.02em', color: '#595c5d' }}>SECONDS</span>
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '11px', color: danger ? '#b31b25' : '#815100' }}>
                    {danger ? 'Tick ending!' : 'Tick Cycle'}
                  </h3>
                  <p style={{ color: '#595c5d', fontSize: '13px', marginTop: '4px' }}>{timeLeft} seconds until next letter</p>
                </div>
              </div>

              {/* Word Tiles */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <p style={{ color: '#595c5d', fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{matchState.word.length} Letters</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
                  {matchState.word.split('').map((char, i) => {
                    const revealed = matchState.revealedTiles[i];
                    return (
                      <motion.div key={i}
                        animate={revealed ? { scale: [1, 1.06, 1] } : {}}
                        transition={{ duration: 0.3 }}
                        style={{
                          width: '80px', height: '112px', borderRadius: '12px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          backgroundColor: revealed ? '#ffffff' : '#dadddf',
                          borderBottom: revealed ? '4px solid rgba(0,105,71,0.3)' : '4px solid #abadae',
                          boxShadow: revealed ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                          transition: 'background-color 0.3s, border-color 0.3s',
                        }}>
                        {revealed ? (
                          <span style={{ fontSize: '48px', fontWeight: 800, color: '#006947', fontFamily: "'Plus Jakarta Sans'" }}>{char}</span>
                        ) : (
                          <div style={{ width: '24px', height: '4px', backgroundColor: '#abadae', borderRadius: '999px' }} />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Input Section */}
              <div style={{ width: '100%', maxWidth: '480px', backgroundColor: '#eff1f2', padding: '24px', borderRadius: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <form onSubmit={handleSubmit}>
                  <input
                    type="text"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value.toUpperCase())}
                    disabled={hasGuessed}
                    maxLength={matchState.word.length}
                    placeholder={hasGuessed ? 'Wait for next tick...' : 'Enter your guess...'}
                    autoFocus
                    style={{
                      width: '100%', height: '80px', backgroundColor: '#dadddf', border: 'none',
                      borderRadius: '16px', paddingLeft: '24px', paddingRight: '24px',
                      fontSize: '24px', fontWeight: 700, color: '#2c2f30', textAlign: 'center',
                      letterSpacing: '0.1em', outline: 'none',
                      opacity: hasGuessed ? 0.5 : 1,
                      fontFamily: "'Inter', sans-serif",
                    }}
                  />
                </form>
                <button
                  onClick={handleSubmit as any}
                  disabled={hasGuessed || !guess.trim()}
                  style={{
                    width: '100%', height: '64px', border: 'none', borderRadius: '12px',
                    background: 'linear-gradient(to right, #0057bd, #6e9fff)',
                    color: 'white', fontWeight: 900, fontSize: '16px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                    cursor: hasGuessed || !guess.trim() ? 'not-allowed' : 'pointer',
                    opacity: hasGuessed || !guess.trim() ? 0.4 : 1,
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  SUBMIT GUESS
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>send</span>
                </button>
                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      style={{ color: '#b31b25', fontSize: '13px', fontWeight: 700, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </main>

        {matchState.status === 'ONGOING' && <RightPanel />}
      </div>
    </div>
  );
};
