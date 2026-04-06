import { Controller, Post, Body, Get, Param, Logger } from '@nestjs/common';
import { MatchmakingService } from './matchmaking.service';
import { GameEngineService } from './game-engine.service';

@Controller('game')
export class GameController {
  private readonly logger = new Logger(GameController.name);

  constructor(
    private readonly matchmakingService: MatchmakingService,
    private readonly gameEngineService: GameEngineService,
  ) {}

  @Post('join')
  join(@Body() body: { playerId: string; username: string }) {
    const players = this.matchmakingService.joinQueue(body.playerId, body.username);
    if (players) {
      const matchId = this.gameEngineService.startMatch(players[0], players[1]);
      return { status: 'MATCH_STARTED', matchId, players };
    }
    return { status: 'QUEUED' };
  }

  @Post('guess')
  guess(@Body() body: { matchId: string; playerId: string; guess: string }) {
    return this.gameEngineService.submitGuess(body.matchId, body.playerId, body.guess);
  }

  @Get('status/:matchId')
  status(@Param('matchId') matchId: string) {
    return this.gameEngineService.getMatchState(matchId);
  }
}
