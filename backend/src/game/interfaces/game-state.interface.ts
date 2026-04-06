export interface PlayerState {
  id: string;
  username: string;
  score: number;
  hasGuessedThisTick: boolean;
}

export interface MatchState {
  matchId: string;
  player1: PlayerState;
  player2: PlayerState;
  word: string;
  revealedTiles: boolean[];
  status: 'ONGOING' | 'COMPLETED';
  roundNumber: number;
}
