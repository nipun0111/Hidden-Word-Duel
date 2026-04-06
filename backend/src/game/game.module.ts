import { Module } from '@nestjs/common';
import { MatchmakingService } from './matchmaking.service';
import { GameEngineService } from './game-engine.service';
import { GameController } from './game.controller';

@Module({
  providers: [MatchmakingService, GameEngineService],
  controllers: [GameController],
  exports: [GameEngineService],
})
export class GameModule {}
