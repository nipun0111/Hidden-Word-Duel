'use client';

import { useGame } from '@/hooks/useGame';
import { Lobby } from '@/components/Lobby';
import { GameBoard } from '@/components/GameBoard';

export default function Home() {
  const {
    matchId,
    joinQueue,
    isQueued,
    matchState,
    sendGuess,
    playerId,
    opponent,
    error,
  } = useGame();

  if (!matchId || !matchState) {
    return <Lobby onJoin={joinQueue} isQueued={isQueued} />;
  }

  return (
    <GameBoard
      matchState={matchState}
      sendGuess={sendGuess}
      playerId={playerId}
      opponent={opponent || 'Opponent'}
      error={error}
    />
  );
}
