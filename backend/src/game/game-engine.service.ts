import { Injectable, Logger } from '@nestjs/common';
import { MatchState, PlayerState } from './interfaces/game-state.interface';
import { WORDS } from './constants/words';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GameEngineService {
  private readonly logger = new Logger(GameEngineService.name);
  private matches: Map<string, MatchState> = new Map();
  private timers: Map<string, NodeJS.Timeout> = new Map();

  // Callback to the gateway for real-time broadcasts
  public onUpdate: (matchId: string, state: MatchState) => void;

  startMatch(p1: { playerId: string; username: string }, p2: { playerId: string; username: string }): MatchState {
    const matchId = uuidv4();
    const word = this.getRandomWord();
    
    const player1: PlayerState = {
      id: p1.playerId,
      username: p1.username,
      score: 0,
      hasGuessedThisTick: false,
    };
    const player2: PlayerState = {
      id: p2.playerId,
      username: p2.username,
      score: 0,
      hasGuessedThisTick: false,
    };

    const matchState: MatchState = {
      matchId,
      player1,
      player2,
      word,
      revealedTiles: new Array(word.length).fill(false),
      status: 'ONGOING',
      roundNumber: 1,
    };

    this.matches.set(matchId, matchState);
    this.logger.log(`Starting match ${matchId}: ${p1.username} vs ${p2.username}. Word: ${word}`);
    
    this.startTickTimer(matchId);
    return matchState;
  }

  private getRandomWord(): string {
    return WORDS[Math.floor(Math.random() * WORDS.length)];
  }

  private startTickTimer(matchId: string) {
    const timer = setInterval(() => {
      this.tick(matchId);
    }, 15000);
    this.timers.set(matchId, timer);
  }

  private tick(matchId: string) {
    const match = this.matches.get(matchId);
    if (!match || match.status === 'COMPLETED') {
      this.stopTimer(matchId);
      return;
    }

    // Reset ticks for players
    match.player1.hasGuessedThisTick = false;
    match.player2.hasGuessedThisTick = false;

    // Find unrevealed tiles
    const unrevealedIndices = match.revealedTiles
      .map((revealed, index) => (!revealed ? index : -1))
      .filter((index) => index !== -1);

    if (unrevealedIndices.length > 1) {
      const randomIndex = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
      match.revealedTiles[randomIndex] = true;
      this.logger.log(`Match ${matchId} TICK: Revealed a tile. Current progress: ${this.getRevealedWord(match)}`);
    } else if (unrevealedIndices.length === 1) {
       // Only one tile left, reveal it and end round as a draw if nobody has guessed.
       match.revealedTiles[unrevealedIndices[0]] = true;
       this.logger.log(`Match ${matchId} TICK: Last tile revealed. Round over.`);
       this.endRound(matchId, null);
    } else {
      this.endRound(matchId, null);
    }

    if (this.onUpdate) {
      this.onUpdate(matchId, { ...match });
    }
  }

  submitGuess(matchId: string, playerId: string, guess: string): { isCorrect: boolean; message: string } {
    const match = this.matches.get(matchId);
    if (!match || match.status === 'COMPLETED') {
      return { isCorrect: false, message: 'Match not found or already completed.' };
    }

    const player = match.player1.id === playerId ? match.player1 : match.player2.id === playerId ? match.player2 : null;
    if (!player) {
      return { isCorrect: false, message: 'Player not in this match.' };
    }

    if (player.hasGuessedThisTick) {
      return { isCorrect: false, message: 'Already guessed this tick. Wait for the next interval!' };
    }

    player.hasGuessedThisTick = true;
    const isCorrect = guess.toUpperCase() === match.word.toUpperCase();

    if (isCorrect) {
      this.logger.log(`Match ${matchId}: Player ${player.username} guessed correctly!`);
      this.endRound(matchId, playerId);
      return { isCorrect: true, message: 'Correct guess!' };
    }

    this.logger.log(`Match ${matchId}: Player ${player.username} guessed incorrectly: ${guess}`);
    return { isCorrect: false, message: 'Incorrect, try again next tick!' };
  }

  private endRound(matchId: string, winnerId: string | null) {
    const match = this.matches.get(matchId);
    if (!match) return;

    this.stopTimer(matchId);
    this.logger.log(`Round ended for match ${matchId}. Winner: ${winnerId || 'Draw'}`);

    if (winnerId) {
      if (match.player1.id === winnerId) match.player1.score++;
      if (match.player2.id === winnerId) match.player2.score++;
    }

    match.status = 'COMPLETED';
    this.logger.log(`Match ${matchId} completed. Final scores: ${match.player1.username}: ${match.player1.score}, ${match.player2.username}: ${match.player2.score}`);
    
    if (this.onUpdate) {
      this.onUpdate(matchId, { ...match });
    }
  }

  private stopTimer(matchId: string) {
    const timer = this.timers.get(matchId);
    if (timer) {
      clearInterval(timer);
      this.timers.delete(matchId);
    }
  }

  handleDisconnect(playerId: string) {
    for (const [matchId, match] of this.matches.entries()) {
      if (match.status === 'ONGOING' && (match.player1.id === playerId || match.player2.id === playerId)) {
        const winnerId = match.player1.id === playerId ? match.player2.id : match.player1.id;
        this.logger.log(`Player ${playerId} disconnected from match ${matchId}. Awarding win to ${winnerId}.`);
        this.endRound(matchId, winnerId);
        break;
      }
    }
  }

  private getRevealedWord(match: MatchState): string {
    return match.word
      .split('')
      .map((char, index) => (match.revealedTiles[index] ? char : '_'))
      .join(' ');
  }

  getMatchState(matchId: string): MatchState | null {
    return this.matches.get(matchId) || null;
  }
}
