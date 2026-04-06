import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MatchmakingService } from './matchmaking.service';
import { GameEngineService } from './game-engine.service';
import { Logger, OnModuleInit } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect, OnModuleInit {
  private readonly logger = new Logger(GameGateway.name);
  
  @WebSocketServer()
  server: Server;

  // Track player IDs to Socket IDs
  private playerSockets: Map<string, string> = new Map();
  // Reverse map for disconnection convenience
  private socketToPlayer: Map<string, string> = new Map();

  constructor(
    private readonly matchmakingService: MatchmakingService,
    private readonly gameEngineService: GameEngineService,
  ) {}

  onModuleInit() {
    this.gameEngineService.onUpdate = (matchId, state) => {
      this.broadcastGameUpdate(matchId, state);
    };
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const playerId = this.socketToPlayer.get(client.id);
    if (playerId) {
      this.gameEngineService.handleDisconnect(playerId);
      this.playerSockets.delete(playerId);
      this.socketToPlayer.delete(client.id);
      this.matchmakingService.leaveQueue(playerId);
      this.logger.log(`Player ${playerId} (${client.id}) disconnected.`);
    }
  }

  @SubscribeMessage('joinQueue')
  handleJoinQueue(
    @MessageBody() data: { playerId: string; username: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { playerId, username } = data;
    
    // Map socket to player
    this.playerSockets.set(playerId, client.id);
    this.socketToPlayer.set(client.id, playerId);

    const matchInfo = this.matchmakingService.joinQueue(playerId, username);
    
    if (matchInfo) {
      const matchState = this.gameEngineService.startMatch(matchInfo[0], matchInfo[1]);
      const matchId = matchState.matchId;
      
      const p1Socket = this.playerSockets.get(matchInfo[0].playerId);
      const p2Socket = this.playerSockets.get(matchInfo[1].playerId);

      if (p1Socket) this.server.to(p1Socket).emit('matchStarted', { matchId, opponent: matchInfo[1].username, initialState: matchState });
      if (p2Socket) this.server.to(p2Socket).emit('matchStarted', { matchId, opponent: matchInfo[0].username, initialState: matchState });

      this.logger.log(`Match ${matchId} started between ${matchInfo[0].username} and ${matchInfo[1].username}`);
    } else {
      client.emit('queueStatus', { status: 'QUEUED' });
    }
  }

  @SubscribeMessage('makeGuess')
  handleMakeGuess(
    @MessageBody() data: { matchId: string; playerId: string; guess: string },
    @ConnectedSocket() client: Socket,
  ) {
    const result = this.gameEngineService.submitGuess(data.matchId, data.playerId, data.guess);
    client.emit('guessResponse', result);
    
    if (result.isCorrect) {
       // Broadcast end of round / match to both players
       const state = this.gameEngineService.getMatchState(data.matchId);
       if (state) {
         this.server.emit(`gameUpdate:${data.matchId}`, state);
       }
    }
  }

  // Called from GameEngineService on every 5-second tick
  broadcastGameUpdate(matchId: string, state: any) {
    this.server.emit(`gameUpdate:${matchId}`, state);
  }
}
