import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MatchmakingService {
  private readonly logger = new Logger(MatchmakingService.name);
  private queue: { playerId: string; username: string }[] = [];

  joinQueue(playerId: string, username: string): { playerId: string; username: string }[] | null {
    if (this.queue.some((p) => p.playerId === playerId)) {
      return null;
    }

    this.queue.push({ playerId, username });
    this.logger.log(`Player ${username} (${playerId}) joined matchmaking queue. Queue size: ${this.queue.length}`);

    if (this.queue.length >= 2) {
      const player1 = this.queue.shift()!;
      const player2 = this.queue.shift()!;
      return [player1, player2];
    }

    return null;
  }

  leaveQueue(playerId: string) {
    this.queue = this.queue.filter((p) => p.playerId !== playerId);
  }
}
