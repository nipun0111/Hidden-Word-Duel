export interface PlayerState {
  id: string;
  username: string;
  score: number;
  hasGuessedThisTick: boolean;
}

export interface RoundResult {
  roundNumber: number;
  word: string;
  winnerId: string | null;
  winnerUsername: string | null;
}

export interface MatchState {
  matchId: string;
  player1: PlayerState;
  player2: PlayerState;
  word: string;
  revealedTiles: boolean[];
  status: 'ONGOING' | 'ROUND_OVER' | 'COMPLETED';
  roundNumber: number;
  totalRounds: number;
  roundHistory: RoundResult[];
}
