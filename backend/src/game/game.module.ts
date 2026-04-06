import { Module } from '@nestjs/common';
import { MatchmakingService } from './matchmaking.service';
import { GameEngineService } from './game-engine.service';
import { GamePersistenceService } from './game-persistence.service';
import { GameController } from './game.controller';
import { GameGateway } from './game.gateway';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [
    PrismaService,
    MatchmakingService,
    GameEngineService,
    GamePersistenceService,
    GameGateway,
  ],
  controllers: [GameController],
  exports: [GameEngineService],
})
export class GameModule {}
