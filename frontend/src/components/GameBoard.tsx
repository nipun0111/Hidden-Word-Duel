import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MatchState, RoundResult } from '../hooks/useGame';

interface GameBoardProps {
  matchState: MatchState;
  sendGuess: (guess: string) => void;
  playerId: string;
  opponent: string;
  error: string | null;
  // Rematch
  rematchStatus: 'idle' | 'pending' | 'declined';
  rematchRequest: { matchId: string; fromUsername: string } | null;
  requestRematch: () => void;
  respondRematch: (accept: boolean) => void;
  goToLobby: () => void;
  onNavigate: (view: string) => void;
}

const TICK = 15;

export const GameBoard: React.FC<GameBoardProps> = ({
  matchState, sendGuess, playerId, opponent, error,
  rematchStatus, rematchRequest, requestRematch, respondRematch, goToLobby, onNavigate,
}) => {
  const [guess, setGuess] = useState('');
  const [timeLeft, setTimeLeft] = useState(TICK);
  const [hasGuessed, setHasGuessed] = useState(false);
  const [log, setLog] = useState<string[]>([`Round ${matchState.roundNumber} started`]);

  const me = matchState.player1.id === playerId ? matchState.player1 : matchState.player2;
  const opp = matchState.player1.id === playerId ? matchState.player2 : matchState.player1;

  // Reset on new tick (tiles change)
  useEffect(() => {
    if (matchState.status === 'ONGOING') {
      setTimeLeft(TICK);
      setHasGuessed(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(matchState.revealedTiles), matchState.roundNumber]);

  // Reset guess on new round
  useEffect(() => {
    setGuess('');
    setHasGuessed(false);
    setTimeLeft(TICK);
    if (matchState.status === 'ONGOING') {
      setLog(prev => [`Round ${matchState.roundNumber} started`, ...prev].slice(0, 15));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchState.roundNumber]);

  // Countdown timer
  useEffect(() => {
    if (matchState.status !== 'ONGOING' || timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft(n => n - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, matchState.status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || hasGuessed || matchState.status !== 'ONGOING') return;
    sendGuess(guess.trim());
    setLog(prev => [`You guessed: ${guess.trim().toUpperCase()}`, ...prev].slice(0, 15));
    setGuess('');
    setHasGuessed(true);
  };

  const danger = timeLeft <= 3;
  const circumference = 2 * Math.PI * 58;
  const dashOffset = circumference * (1 - timeLeft / TICK);

  const winnerId = me.score > opp.score ? me.id : opp.score > me.score ? opp.id : null;
  const iWon = winnerId === playerId;
  const isDraw = winnerId === null;

  // --- Sidebar ---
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
        <a style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: '#0057bd', color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: 500 }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>leaderboard</span> Match
        </a>
        <a onClick={() => onNavigate('history')} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>history</span> History
        </a>
        <a onClick={() => onNavigate('rules')} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>menu_book</span> Rules
        </a>
      </nav>
      <button style={{ width: '100%', padding: '12px', backgroundColor: '#0057bd', color: 'white', fontWeight: 600, borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '14px' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '18px', verticalAlign: 'middle', marginRight: '8px' }}>group_add</span>
        Invite Friend
      </button>
    </aside>
  );

  // --- Right Panel ---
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
                <p style={{ fontSize: '11px', fontWeight: 700, color: '#595c5d' }}>You</p>
                <p style={{ fontSize: '16px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{me.username}</p>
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
                <p style={{ fontSize: '11px', fontWeight: 700, color: '#595c5d' }}>Opponent</p>
                <p style={{ fontSize: '16px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{opponent}</p>
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{opp.score}</p>
          </div>
        </div>
      </div>
      {/* Round Progress */}
      <div>
        <h4 style={{ color: '#595c5d', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>
          Round {matchState.roundNumber} of {matchState.totalRounds}
        </h4>
        <div style={{ display: 'flex', gap: '6px' }}>
          {Array.from({ length: matchState.totalRounds }).map((_, i) => (
            <div key={i} style={{
              flex: 1, height: '6px', borderRadius: '999px',
              backgroundColor: i < matchState.roundNumber ? '#0057bd' : '#dadddf',
            }} />
          ))}
        </div>
      </div>
      {/* Match Log */}
      <div>
        <h4 style={{ color: '#595c5d', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Match Log</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
          {log.map((entry, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', marginTop: '6px', flexShrink: 0, backgroundColor: i === 0 ? '#006947' : '#dadddf' }} />
              <p style={{ fontSize: '12px', color: '#595c5d', lineHeight: '1.4' }}>{entry}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );

  // --- Rematch Request Modal ---
  const RematchModal = () => (
    <div style={{
      position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        style={{ backgroundColor: '#ffffff', borderRadius: '24px', padding: '40px', maxWidth: '400px', width: '90%', textAlign: 'center' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#0057bd', marginBottom: '16px', display: 'block' }}>sports_esports</span>
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'", marginBottom: '8px' }}>Rematch Request!</h2>
        <p style={{ color: '#595c5d', fontSize: '15px', marginBottom: '32px' }}>
          <strong>{rematchRequest?.fromUsername}</strong> wants to play again. Do you accept?
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => respondRematch(true)} style={{
            flex: 1, padding: '14px', backgroundColor: '#006947', color: 'white', borderRadius: '12px',
            border: 'none', fontWeight: 700, fontSize: '15px', cursor: 'pointer',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', verticalAlign: 'middle', marginRight: '6px' }}>check</span>
            Accept
          </button>
          <button onClick={() => respondRematch(false)} style={{
            flex: 1, padding: '14px', backgroundColor: '#f5f6f7', color: '#2c2f30', borderRadius: '12px',
            border: '1px solid #dadddf', fontWeight: 700, fontSize: '15px', cursor: 'pointer',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', verticalAlign: 'middle', marginRight: '6px' }}>close</span>
            Decline
          </button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f5f6f7', fontFamily: "'Inter', sans-serif" }}>
      {/* Rematch Request Modal */}
      {rematchRequest && <RematchModal />}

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
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 48px', gap: '32px', backgroundColor: '#f5f6f7', overflowY: 'auto' }}>

          {matchState.status === 'COMPLETED' ? (
            // ── MATCH COMPLETE (All 5 rounds done) ──
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '100%', maxWidth: '800px' }}>
              <section style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '44px', fontWeight: 800, color: '#2c2f30', letterSpacing: '-0.04em', fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1.1, marginBottom: '8px' }}>
                  MATCH COMPLETE: <span style={{ color: '#0057bd' }}>
                    {isDraw ? 'DRAW!' : iWon ? `${me.username.toUpperCase()} WINS!` : `${opponent.toUpperCase()} WINS!`}
                  </span>
                </h1>
                <p style={{ color: '#595c5d', fontSize: '15px' }}>All {matchState.totalRounds} rounds played.</p>
              </section>

              <div style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: '20px', marginBottom: '32px' }}>
                {/* Scoreboard */}
                <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', border: '1px solid #e6e8ea' }}>
                  <div style={{ position: 'absolute', top: '12px', right: '12px', opacity: 0.08 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '72px' }}>trophy</span>
                  </div>
                  <h3 style={{ color: '#595c5d', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px', fontWeight: 700, marginBottom: '28px' }}>Final Scoreboard</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '40px', width: '100%', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#6e9fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px', outline: '4px solid rgba(0,87,189,0.1)' }}>
                        <span style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>{me.username.slice(0, 2).toUpperCase()}</span>
                      </div>
                      <span style={{ fontSize: '40px', fontWeight: 900, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{me.score}</span>
                      {iWon && <span style={{ color: '#006947', fontWeight: 700, fontSize: '12px', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><span className="material-symbols-outlined" style={{ fontSize: '14px', fontVariationSettings: "'FILL' 1" }}>check_circle</span> Winner</span>}
                    </div>
                    <div style={{ height: '80px', width: '1px', backgroundColor: '#dadddf' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: iWon ? 0.6 : 1 }}>
                      <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#dadddf', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '18px', fontWeight: 700, color: '#595c5d' }}>{opponent.slice(0, 2).toUpperCase()}</span>
                      </div>
                      <span style={{ fontSize: '40px', fontWeight: 900, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{opp.score}</span>
                      {!iWon && !isDraw && <span style={{ color: '#006947', fontWeight: 700, fontSize: '12px', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><span className="material-symbols-outlined" style={{ fontSize: '14px', fontVariationSettings: "'FILL' 1" }}>check_circle</span> Winner</span>}
                    </div>
                  </div>
                </div>

                {/* Round History */}
                <div style={{ backgroundColor: '#eff1f2', padding: '28px', borderRadius: '16px' }}>
                  <h3 style={{ color: '#595c5d', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px', fontWeight: 700, marginBottom: '16px' }}>Round History</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {matchState.roundHistory.map((round) => {
                      const iWonRound = round.winnerId === playerId;
                      const isDrawRound = !round.winnerId;
                      return (
                        <div key={round.roundNumber} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '12px 14px', backgroundColor: '#ffffff', borderRadius: '10px',
                          borderLeft: iWonRound ? '4px solid #006947' : isDrawRound ? '4px solid #abadae' : '4px solid transparent',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: '#595c5d', backgroundColor: '#e6e8ea', padding: '3px 8px', borderRadius: '4px' }}>R{round.roundNumber}</span>
                            <div>
                              <p style={{ fontWeight: 700, fontSize: '14px', color: '#2c2f30' }}>{round.word.toUpperCase()}</p>
                              <p style={{ fontSize: '11px', color: '#595c5d' }}>{round.word.length} letters</p>
                            </div>
                          </div>
                          <span style={{
                            fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '999px',
                            backgroundColor: iWonRound ? '#69f6b830' : '#e6e8ea',
                            color: iWonRound ? '#006947' : '#595c5d',
                          }}>
                            {iWonRound ? '+1 Point' : isDrawRound ? 'Draw' : '0 Points'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button onClick={requestRematch} disabled={rematchStatus !== 'idle'}
                  style={{ padding: '14px 36px', backgroundColor: '#0057bd', color: 'white', borderRadius: '12px', fontWeight: 700, fontSize: '15px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 4px 12px rgba(0,87,189,0.2)', opacity: rematchStatus !== 'idle' ? 0.6 : 1 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>replay</span>
                  {rematchStatus === 'pending' ? 'WAITING...' : rematchStatus === 'declined' ? 'DECLINED' : 'REMATCH'}
                </button>
                <button onClick={goToLobby} style={{ padding: '14px 36px', border: '2px solid rgba(171,173,174,0.3)', backgroundColor: 'transparent', color: '#2c2f30', borderRadius: '12px', fontWeight: 700, fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>door_open</span> BACK TO LOBBY
                </button>
              </div>
            </motion.div>

          ) : matchState.status === 'ROUND_OVER' ? (
            // ── ROUND OVER (Inter-round screen) ──
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '100%', maxWidth: '640px', textAlign: 'center' }}>
              {/* Background blurs */}
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '-40%', right: '-20%', width: '300px', height: '300px', backgroundColor: '#006947', opacity: 0.04, filter: 'blur(80px)', borderRadius: '50%' }} />
                <div style={{ position: 'absolute', bottom: '-40%', left: '-20%', width: '250px', height: '250px', backgroundColor: '#0057bd', opacity: 0.04, filter: 'blur(80px)', borderRadius: '50%' }} />
              </div>

              <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'", letterSpacing: '-0.04em', marginBottom: '12px' }}>
                {matchState.roundHistory[matchState.roundHistory.length - 1]?.winnerId === playerId
                  ? 'YOU WIN THE ROUND!'
                  : matchState.roundHistory[matchState.roundHistory.length - 1]?.winnerId
                  ? `${opponent.toUpperCase()} WINS!`
                  : 'ROUND DRAW!'}
              </h2>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 24px', backgroundColor: '#69f6b8', color: '#005a3c', borderRadius: '999px', fontWeight: 700, fontSize: '13px', marginBottom: '40px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                ROUND {matchState.roundNumber} OF {matchState.totalRounds} COMPLETED
              </div>

              {/* Word Reveal */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '40px' }}>
                {matchState.word.split('').map((char, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    style={{ width: '72px', height: '88px', backgroundColor: '#ffffff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '4px solid #006947', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                    <span style={{ fontSize: '36px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{char}</span>
                  </motion.div>
                ))}
              </div>

              {/* Score summary */}
              <div style={{ backgroundColor: '#eff1f2', padding: '28px', borderRadius: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <p style={{ color: '#595c5d', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Current Score</p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '40px', fontWeight: 800, color: '#0057bd', fontFamily: "'Plus Jakarta Sans'" }}>{me.score}</span>
                  <span style={{ fontSize: '20px', color: '#595c5d', fontWeight: 700 }}>-</span>
                  <span style={{ fontSize: '40px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{opp.score}</span>
                </div>
                {/* Round Progress */}
                <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '240px', justifyContent: 'center' }}>
                  {Array.from({ length: matchState.totalRounds }).map((_, i) => (
                    <div key={i} style={{
                      flex: 1, height: '6px', borderRadius: '999px',
                      backgroundColor: i < matchState.roundNumber ? '#006947' : '#dadddf',
                    }} />
                  ))}
                </div>
                <p style={{ color: '#595c5d', fontSize: '14px', fontWeight: 500, marginTop: '8px' }}>
                  Next round starting in a few seconds...
                </p>
              </div>
            </motion.div>

          ) : (
            // ── ACTIVE GAME (ONGOING) ──
            <>
              {/* Timer Ring */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{ position: 'relative', width: '120px', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 128 128">
                    <circle cx="64" cy="64" r="58" fill="transparent" stroke="#e0e3e4" strokeWidth="8" />
                    <circle cx="64" cy="64" r="58" fill="transparent" stroke={danger ? '#b31b25' : '#815100'} strokeWidth="8"
                      strokeDasharray={circumference} strokeDashoffset={dashOffset}
                      style={{ transition: 'stroke-dashoffset 1s linear' }} />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '28px', fontWeight: 900, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>{timeLeft}</span>
                    <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.02em', color: '#595c5d' }}>SEC</span>
                  </div>
                </div>
                <p style={{ color: '#595c5d', fontSize: '12px', fontWeight: 600 }}>
                  Round {matchState.roundNumber} of {matchState.totalRounds}
                </p>
              </div>

              {/* Word Tiles */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <p style={{ color: '#595c5d', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{matchState.word.length} Letters</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
                  {matchState.word.split('').map((char, i) => {
                    const revealed = matchState.revealedTiles[i];
                    return (
                      <motion.div key={i}
                        animate={revealed ? { scale: [1, 1.06, 1] } : {}}
                        transition={{ duration: 0.3 }}
                        style={{
                          width: '72px', height: '100px', borderRadius: '12px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          backgroundColor: revealed ? '#ffffff' : '#dadddf',
                          borderBottom: revealed ? '4px solid rgba(0,105,71,0.3)' : '4px solid #abadae',
                          boxShadow: revealed ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                        }}>
                        {revealed ? (
                          <span style={{ fontSize: '42px', fontWeight: 800, color: '#006947', fontFamily: "'Plus Jakarta Sans'" }}>{char}</span>
                        ) : (
                          <div style={{ width: '24px', height: '4px', backgroundColor: '#abadae', borderRadius: '999px' }} />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Input */}
              <div style={{ width: '100%', maxWidth: '480px', backgroundColor: '#eff1f2', padding: '24px', borderRadius: '32px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <form onSubmit={handleSubmit}>
                  <input type="text" value={guess} onChange={(e) => setGuess(e.target.value.toUpperCase())}
                    disabled={hasGuessed} maxLength={matchState.word.length}
                    placeholder={hasGuessed ? 'Wait for next tick...' : 'Enter your guess...'} autoFocus
                    style={{
                      width: '100%', height: '72px', backgroundColor: '#dadddf', border: 'none',
                      borderRadius: '16px', padding: '0 24px', fontSize: '22px', fontWeight: 700,
                      color: '#2c2f30', textAlign: 'center', letterSpacing: '0.1em', outline: 'none',
                      opacity: hasGuessed ? 0.5 : 1, fontFamily: "'Inter', sans-serif",
                    }}
                  />
                </form>
                <button onClick={handleSubmit as any} disabled={hasGuessed || !guess.trim()}
                  style={{
                    width: '100%', height: '56px', border: 'none', borderRadius: '12px',
                    background: 'linear-gradient(to right, #0057bd, #6e9fff)',
                    color: 'white', fontWeight: 900, fontSize: '15px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    cursor: hasGuessed || !guess.trim() ? 'not-allowed' : 'pointer',
                    opacity: hasGuessed || !guess.trim() ? 0.4 : 1,
                  }}>
                  SUBMIT GUESS
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span>
                </button>
                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      style={{ color: '#b31b25', fontSize: '12px', fontWeight: 700, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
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
