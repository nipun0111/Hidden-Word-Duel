import { Module } from '@nestjs/common';
import { MatchmakingService } from './matchmaking.service';
import { GameEngineService } from './game-engine.service';
import { GameController } from './game.controller';
import { GameGateway } from './game.gateway';

@Module({
  providers: [MatchmakingService, GameEngineService, GameGateway],
  controllers: [GameController],
  exports: [GameEngineService],
})
export class GameModule {}
