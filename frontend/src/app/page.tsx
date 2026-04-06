'use client';

import { useGame, ViewPage } from '@/hooks/useGame';
import { Lobby } from '@/components/Lobby';
import { GameBoard } from '@/components/GameBoard';
import { Rules } from '@/components/Rules';
import { History } from '@/components/History';

export default function Home() {
  const {
    matchId, joinQueue, isQueued, matchState, sendGuess,
    playerId, username, opponent, error,
    currentView, setCurrentView,
    rematchRequest, rematchStatus, requestRematch, respondRematch,
    matchHistory, fetchHistory, goToLobby,
  } = useGame();

  const handleNavigate = (view: string) => {
    setCurrentView(view as ViewPage);
  };

  // Show game board if in a match
  if (currentView === 'game' && matchId && matchState) {
    return (
      <GameBoard
        matchState={matchState}
        sendGuess={sendGuess}
        playerId={playerId}
        opponent={opponent || 'Opponent'}
        error={error}
        rematchStatus={rematchStatus}
        rematchRequest={rematchRequest}
        requestRematch={requestRematch}
        respondRematch={respondRematch}
        goToLobby={goToLobby}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentView === 'rules') {
    return <Rules onNavigate={handleNavigate} />;
  }

  if (currentView === 'history') {
    return (
      <History
        playerId={playerId}
        matchHistory={matchHistory}
        fetchHistory={fetchHistory}
        onNavigate={handleNavigate}
      />
    );
  }

  // Default: Lobby
  return <Lobby onJoin={joinQueue} isQueued={isQueued} onNavigate={handleNavigate} />;
}
