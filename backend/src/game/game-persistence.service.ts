import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MatchState } from './interfaces/game-state.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GamePersistenceService {
  private readonly logger = new Logger(GamePersistenceService.name);

  constructor(private readonly db: PrismaService) {}

  /**
   * Save a completed match and all its rounds to the database.
   * Creates Player records if they don't exist.
   */
  async persistMatch(matchState: MatchState): Promise<void> {
    if (!this.db.isConnected()) {
      this.logger.warn('DB not connected — skipping persistence.');
      return;
    }

    try {
      // Upsert Player 1
      const p1Id = await this.upsertPlayer(matchState.player1.username);
      // Upsert Player 2
      const p2Id = await this.upsertPlayer(matchState.player2.username);

      if (!p1Id || !p2Id) {
        this.logger.error('Failed to upsert players.');
        return;
      }

      // Determine match winner and update totalWins
      const winnerId = matchState.player1.score > matchState.player2.score
        ? p1Id
        : matchState.player2.score > matchState.player1.score
        ? p2Id
        : null;

      if (winnerId) {
        await this.db.query(
          `UPDATE "Player" SET "totalWins" = "totalWins" + 1 WHERE id = $1`,
          [winnerId],
        );
      }

      // Create Match record
      const matchId = uuidv4();
      await this.db.query(
        `INSERT INTO "Match" (id, "player1Id", "player2Id", score1, score2, status, "createdAt")
         VALUES ($1, $2, $3, $4, $5, 'COMPLETED', NOW())`,
        [matchId, p1Id, p2Id, matchState.player1.score, matchState.player2.score],
      );

      // Create Round records
      for (const round of matchState.roundHistory) {
        let dbWinnerId: string | null = null;
        if (round.winnerId === matchState.player1.id) dbWinnerId = p1Id;
        else if (round.winnerId === matchState.player2.id) dbWinnerId = p2Id;

        const roundId = uuidv4();
        await this.db.query(
          `INSERT INTO "Round" (id, "matchId", word, "winnerId", "roundNumber", "createdAt")
           VALUES ($1, $2, $3, $4, $5, NOW())`,
          [roundId, matchId, round.word, dbWinnerId, round.roundNumber],
        );
      }

      this.logger.log(
        `Persisted match: ${matchState.player1.username} ${matchState.player1.score} - ${matchState.player2.score} ${matchState.player2.username}`,
      );
    } catch (error) {
      this.logger.error(`Failed to persist match: ${(error as Error).message}`);
    }
  }

  private async upsertPlayer(username: string): Promise<string | null> {
    // Try to find existing
    const existing = await this.db.query(
      `SELECT id FROM "Player" WHERE username = $1`,
      [username],
    );
    if (existing?.rows?.length > 0) return existing.rows[0].id;

    // Create new
    const id = uuidv4();
    const result = await this.db.query(
      `INSERT INTO "Player" (id, username, "totalWins", "createdAt") VALUES ($1, $2, 0, NOW()) RETURNING id`,
      [id, username],
    );
    return result?.rows?.[0]?.id || null;
  }

  /**
   * Load match history from DB for a given username.
   */
  async getPlayerMatches(username: string): Promise<any[]> {
    if (!this.db.isConnected()) return [];

    try {
      const result = await this.db.query(
        `SELECT m.*, 
                p1.username as p1_username, p2.username as p2_username,
                json_agg(json_build_object(
                  'roundNumber', r."roundNumber",
                  'word', r.word,
                  'winnerId', r."winnerId"
                ) ORDER BY r."roundNumber") as rounds
         FROM "Match" m
         JOIN "Player" p1 ON m."player1Id" = p1.id
         JOIN "Player" p2 ON m."player2Id" = p2.id
         LEFT JOIN "Round" r ON r."matchId" = m.id
         WHERE (p1.username = $1 OR p2.username = $1)
               AND m.status = 'COMPLETED'
         GROUP BY m.id, p1.username, p2.username
         ORDER BY m."createdAt" DESC`,
        [username],
      );
      return result?.rows || [];
    } catch (error) {
      this.logger.error(`Failed to load history: ${(error as Error).message}`);
      return [];
    }
  }
}
