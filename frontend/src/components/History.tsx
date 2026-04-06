import React, { useEffect } from 'react';
import { MatchState, RoundResult } from '../hooks/useGame';

interface HistoryProps {
  playerId: string;
  matchHistory: MatchState[];
  fetchHistory: () => void;
  onNavigate: (view: string) => void;
}

export const History: React.FC<HistoryProps> = ({ playerId, matchHistory, fetchHistory, onNavigate }) => {
  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const getMyScore = (m: MatchState) => m.player1.id === playerId ? m.player1.score : m.player2.score;
  const getOppScore = (m: MatchState) => m.player1.id === playerId ? m.player2.score : m.player1.score;
  const getOppName = (m: MatchState) => m.player1.id === playerId ? m.player2.username : m.player1.username;
  const getMyName = (m: MatchState) => m.player1.id === playerId ? m.player1.username : m.player2.username;

  const getRoundPoint = (r: RoundResult): number => {
    if (r.winnerId === playerId) return 1;
    return 0;
  };

  const getMatchResult = (m: MatchState): 'WIN' | 'LOSS' | 'DRAW' => {
    const my = getMyScore(m);
    const opp = getOppScore(m);
    if (my > opp) return 'WIN';
    if (opp > my) return 'LOSS';
    return 'DRAW';
  };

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
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#e0e3e4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="material-symbols-outlined" style={{ color: '#595c5d', fontSize: '20px' }}>person</span>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, paddingTop: '64px' }}>
        {/* Sidebar */}
        <aside className="hidden lg:flex" style={{
          flexDirection: 'column', height: 'calc(100vh - 64px)', width: '256px',
          backgroundColor: '#eff1f2', padding: '16px', gap: '8px',
          position: 'sticky', top: '64px', flexShrink: 0,
        }}>
          <div style={{ padding: '16px 8px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Navigation</h3>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            <a onClick={() => onNavigate('lobby')} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>sports_esports</span> Match
            </a>
            <a style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: '#0057bd', color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>history</span> History
            </a>
            <a onClick={() => onNavigate('rules')} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>menu_book</span> Rules
            </a>
          </nav>
        </aside>

        {/* Main */}
        <main style={{ flex: 1, padding: '48px 32px', maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ marginBottom: '40px' }}>
            <h1 style={{ fontSize: '40px', fontWeight: 800, color: '#2c2f30', letterSpacing: '-0.04em', fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: '8px' }}>
              Match History
            </h1>
            <p style={{ color: '#595c5d', fontSize: '16px' }}>Your past duels and round-by-round results.</p>
          </div>

          {matchHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#595c5d' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '64px', color: '#dadddf', marginBottom: '16px', display: 'block' }}>history</span>
              <p style={{ fontSize: '18px', fontWeight: 600 }}>No matches played yet</p>
              <p style={{ fontSize: '14px', marginTop: '8px' }}>Play a match and your results will appear here.</p>
              <button onClick={() => onNavigate('lobby')} style={{
                marginTop: '24px', padding: '12px 32px', backgroundColor: '#0057bd', color: 'white',
                borderRadius: '12px', border: 'none', fontWeight: 700, fontSize: '14px', cursor: 'pointer',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '8px' }}>sports_esports</span>
                Find a Match
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {matchHistory.map((match, idx) => {
                const result = getMatchResult(match);
                const resultColor = result === 'WIN' ? '#006947' : result === 'LOSS' ? '#b31b25' : '#815100';
                const resultBg = result === 'WIN' ? '#69f6b820' : result === 'LOSS' ? '#fb515120' : '#f8a01020';

                return (
                  <div key={match.matchId} style={{
                    backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px',
                    border: '1px solid #e6e8ea', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  }}>
                    {/* Match Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <div>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: '#595c5d', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                          Match #{matchHistory.length - idx}
                        </p>
                        <p style={{ fontSize: '18px', fontWeight: 700, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'", marginTop: '4px' }}>
                          {getMyName(match)} vs {getOppName(match)}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{
                          backgroundColor: resultBg, color: resultColor,
                          fontSize: '12px', fontWeight: 700, padding: '6px 16px',
                          borderRadius: '999px', textTransform: 'uppercase', letterSpacing: '0.05em',
                        }}>
                          {result}
                        </span>
                        <span style={{ fontSize: '20px', fontWeight: 800, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans'" }}>
                          {getMyScore(match)} - {getOppScore(match)}
                        </span>
                      </div>
                    </div>

                    {/* Round History */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {match.roundHistory.map((round) => {
                        const point = getRoundPoint(round);
                        const iWon = round.winnerId === playerId;
                        const isDraw = !round.winnerId;
                        return (
                          <div key={round.roundNumber} style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '12px 16px', backgroundColor: '#f5f6f7', borderRadius: '10px',
                            borderLeft: iWon ? '4px solid #006947' : isDraw ? '4px solid #abadae' : '4px solid #b31b25',
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <span style={{
                                fontSize: '11px', fontWeight: 700, color: '#595c5d',
                                backgroundColor: '#e6e8ea', padding: '4px 8px', borderRadius: '4px',
                              }}>R{round.roundNumber}</span>
                              <div>
                                <p style={{ fontWeight: 700, fontSize: '15px', color: '#2c2f30', letterSpacing: '0.1em' }}>
                                  {round.word.toUpperCase()}
                                </p>
                                <p style={{ fontSize: '12px', color: '#595c5d' }}>
                                  {round.word.length} letters
                                </p>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{
                                fontSize: '12px', fontWeight: 600, padding: '4px 12px', borderRadius: '999px',
                                backgroundColor: iWon ? '#69f6b830' : isDraw ? '#e6e8ea' : '#fb515120',
                                color: iWon ? '#006947' : isDraw ? '#595c5d' : '#b31b25',
                              }}>
                                {iWon ? 'Won' : isDraw ? 'Draw' : 'Lost'}
                              </span>
                              <span style={{
                                fontSize: '16px', fontWeight: 800, color: point > 0 ? '#006947' : '#595c5d',
                                fontFamily: "'Plus Jakarta Sans'", minWidth: '24px', textAlign: 'center',
                              }}>
                                {point > 0 ? '+1' : '0'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
