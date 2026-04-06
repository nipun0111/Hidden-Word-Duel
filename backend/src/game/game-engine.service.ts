import { Injectable, Logger } from '@nestjs/common';
import { MatchState, PlayerState, RoundResult } from './interfaces/game-state.interface';
import { WORDS } from './constants/words';
import { v4 as uuidv4 } from 'uuid';

const TOTAL_ROUNDS = 5;
const TICK_INTERVAL_MS = 15000;
const ROUND_BREAK_MS = 5000;

@Injectable()
export class GameEngineService {
  private readonly logger = new Logger(GameEngineService.name);
  private matches: Map<string, MatchState> = new Map();
  private timers: Map<string, NodeJS.Timeout> = new Map();

  // Callbacks to the gateway
  public onUpdate: (matchId: string, state: MatchState) => void;
  public onRoundOver: (matchId: string, state: MatchState) => void;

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
      totalRounds: TOTAL_ROUNDS,
      roundHistory: [],
    };

    this.matches.set(matchId, matchState);
    this.logger.log(`Match ${matchId} started: ${p1.username} vs ${p2.username}. Round 1 word: ${word}`);

    this.startTickTimer(matchId);
    return matchState;
  }

  private getRandomWord(): string {
    return WORDS[Math.floor(Math.random() * WORDS.length)];
  }

  private startTickTimer(matchId: string) {
    const timer = setInterval(() => {
      this.tick(matchId);
    }, TICK_INTERVAL_MS);
    this.timers.set(matchId, timer);
  }

  private tick(matchId: string) {
    const match = this.matches.get(matchId);
    if (!match || match.status !== 'ONGOING') {
      this.stopTimer(matchId);
      return;
    }

    // Reset per-tick guess flags
    match.player1.hasGuessedThisTick = false;
    match.player2.hasGuessedThisTick = false;

    // Find unrevealed tiles
    const unrevealedIndices = match.revealedTiles
      .map((revealed, index) => (!revealed ? index : -1))
      .filter((index) => index !== -1);

    if (unrevealedIndices.length > 1) {
      const randomIndex = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
      match.revealedTiles[randomIndex] = true;
      this.logger.log(`Match ${matchId} R${match.roundNumber} TICK: Revealed tile. Progress: ${this.getRevealedWord(match)}`);
    } else if (unrevealedIndices.length === 1) {
      match.revealedTiles[unrevealedIndices[0]] = true;
      this.logger.log(`Match ${matchId} R${match.roundNumber}: Last tile revealed. Round draw.`);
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
    if (!match || match.status !== 'ONGOING') {
      return { isCorrect: false, message: 'Match not found or not active.' };
    }

    const player = match.player1.id === playerId ? match.player1
      : match.player2.id === playerId ? match.player2 : null;
    if (!player) {
      return { isCorrect: false, message: 'Player not in this match.' };
    }

    if (player.hasGuessedThisTick) {
      return { isCorrect: false, message: 'Already guessed this tick!' };
    }

    player.hasGuessedThisTick = true;
    const isCorrect = guess.toUpperCase() === match.word.toUpperCase();

    if (isCorrect) {
      this.logger.log(`Match ${matchId} R${match.roundNumber}: ${player.username} guessed correctly!`);
      this.endRound(matchId, playerId);
      return { isCorrect: true, message: 'Correct!' };
    }

    this.logger.log(`Match ${matchId} R${match.roundNumber}: ${player.username} guessed wrong: ${guess}`);
    return { isCorrect: false, message: 'Incorrect, try next tick!' };
  }

  private endRound(matchId: string, winnerId: string | null) {
    const match = this.matches.get(matchId);
    if (!match) return;

    this.stopTimer(matchId);

    // Score the winner
    let winnerUsername: string | null = null;
    if (winnerId) {
      if (match.player1.id === winnerId) { match.player1.score++; winnerUsername = match.player1.username; }
      if (match.player2.id === winnerId) { match.player2.score++; winnerUsername = match.player2.username; }
    }

    // Record round result
    const roundResult: RoundResult = {
      roundNumber: match.roundNumber,
      word: match.word,
      winnerId,
      winnerUsername,
    };
    match.roundHistory.push(roundResult);

    this.logger.log(`Match ${matchId} R${match.roundNumber} ended. Winner: ${winnerUsername || 'Draw'}. Score: ${match.player1.score}-${match.player2.score}`);

    if (match.roundNumber >= TOTAL_ROUNDS) {
      // Match is done
      match.status = 'COMPLETED';
      this.logger.log(`Match ${matchId} COMPLETED. Final: ${match.player1.username} ${match.player1.score} - ${match.player2.score} ${match.player2.username}`);
      if (this.onUpdate) this.onUpdate(matchId, { ...match });
    } else {
      // Round over, schedule next round
      match.status = 'ROUND_OVER';
      if (this.onUpdate) this.onUpdate(matchId, { ...match });

      // Auto-start next round after break
      setTimeout(() => {
        this.startNextRound(matchId);
      }, ROUND_BREAK_MS);
    }
  }

  private startNextRound(matchId: string) {
    const match = this.matches.get(matchId);
    if (!match || match.status === 'COMPLETED') return;

    const newWord = this.getRandomWord();
    match.roundNumber++;
    match.word = newWord;
    match.revealedTiles = new Array(newWord.length).fill(false);
    match.status = 'ONGOING';
    match.player1.hasGuessedThisTick = false;
    match.player2.hasGuessedThisTick = false;

    this.logger.log(`Match ${matchId} R${match.roundNumber} starting. Word: ${newWord}`);

    this.startTickTimer(matchId);
    if (this.onUpdate) this.onUpdate(matchId, { ...match });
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
      if ((match.status === 'ONGOING' || match.status === 'ROUND_OVER') &&
          (match.player1.id === playerId || match.player2.id === playerId)) {
        const winnerId = match.player1.id === playerId ? match.player2.id : match.player1.id;
        this.logger.log(`Player ${playerId} disconnected. Awarding remaining rounds to ${winnerId}.`);
        // Award all remaining rounds to the connected player
        const remaining = TOTAL_ROUNDS - match.roundNumber;
        if (match.player1.id === winnerId) match.player1.score += remaining;
        if (match.player2.id === winnerId) match.player2.score += remaining;
        // Fill remaining round history
        for (let i = match.roundNumber; i <= TOTAL_ROUNDS; i++) {
          match.roundHistory.push({
            roundNumber: i,
            word: i === match.roundNumber ? match.word : 'N/A',
            winnerId,
            winnerUsername: match.player1.id === winnerId ? match.player1.username : match.player2.username,
          });
        }
        match.status = 'COMPLETED';
        this.stopTimer(matchId);
        if (this.onUpdate) this.onUpdate(matchId, { ...match });
        break;
      }
    }
  }

  private getRevealedWord(match: MatchState): string {
    return match.word.split('').map((c, i) => (match.revealedTiles[i] ? c : '_')).join(' ');
  }

  getMatchState(matchId: string): MatchState | null {
    return this.matches.get(matchId) || null;
  }

  // Get players info for rematch
  getMatchPlayers(matchId: string): { p1: { playerId: string; username: string }; p2: { playerId: string; username: string } } | null {
    const match = this.matches.get(matchId);
    if (!match) return null;
    return {
      p1: { playerId: match.player1.id, username: match.player1.username },
      p2: { playerId: match.player2.id, username: match.player2.username },
    };
  }

  // Get all completed matches for a player
  getPlayerHistory(playerId: string): MatchState[] {
    const result: MatchState[] = [];
    for (const match of this.matches.values()) {
      if (match.status === 'COMPLETED' &&
          (match.player1.id === playerId || match.player2.id === playerId)) {
        result.push({ ...match });
      }
    }
    return result;
  }
}
