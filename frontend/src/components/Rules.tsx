import React from 'react';

interface RulesProps {
  onNavigate: (view: string) => void;
}

export const Rules: React.FC<RulesProps> = ({ onNavigate }) => {
  const Section = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
    <div style={{
      backgroundColor: '#ffffff', borderRadius: '16px', padding: '32px',
      border: '1px solid #e6e8ea', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#6e9fff20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="material-symbols-outlined" style={{ color: '#0057bd', fontSize: '22px' }}>{icon}</span>
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#2c2f30', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{title}</h3>
      </div>
      <div style={{ color: '#595c5d', fontSize: '14px', lineHeight: '1.8' }}>{children}</div>
    </div>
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
            <a onClick={() => onNavigate('history')} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#2c2f30', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>history</span> History
            </a>
            <a style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: '#0057bd', color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>menu_book</span> Rules
            </a>
          </nav>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, padding: '48px 32px', maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ marginBottom: '40px' }}>
            <h1 style={{ fontSize: '40px', fontWeight: 800, color: '#2c2f30', letterSpacing: '-0.04em', fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: '8px' }}>
              Game Rules
            </h1>
            <p style={{ color: '#595c5d', fontSize: '16px' }}>Everything you need to know about Word Kinetic.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Section icon="sports_esports" title="How to Play">
              <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>Enter your username and click <strong>FIND MATCH</strong> to join the matchmaking queue.</li>
                <li>You'll be paired with another player in real-time.</li>
                <li>A hidden word is chosen for each round. Letters are revealed one at a time every <strong>15 seconds</strong>.</li>
                <li>Type your guess and submit. You get <strong>one guess per tick</strong> (per 15-second interval).</li>
                <li>The first player to guess the word correctly wins the round and earns <strong>1 point</strong>.</li>
                <li>If all letters are revealed and nobody guesses, the round is a <strong>draw</strong> (0 points).</li>
              </ol>
            </Section>

            <Section icon="format_list_numbered" title="Match Structure">
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>Each match consists of <strong>5 rounds</strong>.</li>
                <li>After each round, both players see the revealed word and the round result for <strong>5 seconds</strong>.</li>
                <li>A new word is chosen for each round.</li>
                <li>The player with the most points after 5 rounds wins the match.</li>
                <li>If the score is tied after 5 rounds, the match is a <strong>draw</strong>.</li>
              </ul>
            </Section>

            <Section icon="emoji_events" title="Scoring">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ backgroundColor: '#f5f6f7', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                  <p style={{ fontSize: '32px', fontWeight: 900, color: '#006947', fontFamily: "'Plus Jakarta Sans'" }}>+1</p>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#595c5d', marginTop: '4px' }}>Correct guess wins the round</p>
                </div>
                <div style={{ backgroundColor: '#f5f6f7', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                  <p style={{ fontSize: '32px', fontWeight: 900, color: '#595c5d', fontFamily: "'Plus Jakarta Sans'" }}>0</p>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#595c5d', marginTop: '4px' }}>Draw or incorrect — no points</p>
                </div>
              </div>
            </Section>

            <Section icon="visibility" title="Tile Reveal Mechanics">
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>Letters are revealed in <strong>random order</strong> — not left-to-right.</li>
                <li>A new tile is revealed every <strong>15 seconds</strong> (one tick cycle).</li>
                <li>Hidden tiles appear as dashes; revealed tiles show the letter in green.</li>
                <li>The word length is displayed above the tiles to help you guess.</li>
              </ul>
            </Section>

            <Section icon="replay" title="Rematch">
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>After a match ends, either player can click <strong>REMATCH</strong>.</li>
                <li>The opponent receives a popup to <strong>Accept</strong> or <strong>Decline</strong>.</li>
                <li>If accepted, a brand new 5-round match begins between the same players.</li>
                <li>If declined, you can return to the lobby and find a new opponent.</li>
              </ul>
            </Section>

            <Section icon="tips_and_updates" title="Tips & Strategy">
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>Pay attention to word length — it narrows down possibilities significantly.</li>
                <li>Guess early! The fewer tiles revealed, the more impressive the win.</li>
                <li>Think about common letter patterns as tiles are revealed.</li>
                <li>You only get one guess per tick, so make it count!</li>
              </ul>
            </Section>
          </div>
        </main>
      </div>
    </div>
  );
};
