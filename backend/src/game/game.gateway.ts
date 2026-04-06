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
import { GamePersistenceService } from './game-persistence.service';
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
  private socketToPlayer: Map<string, string> = new Map();
  // Pending rematch requests: matchId -> requesterId
  private pendingRematches: Map<string, string> = new Map();

  constructor(
    private readonly matchmakingService: MatchmakingService,
    private readonly gameEngineService: GameEngineService,
    private readonly persistenceService: GamePersistenceService,
  ) {}

  onModuleInit() {
    this.gameEngineService.onUpdate = (matchId, state) => {
      this.broadcastGameUpdate(matchId, state);
      // Persist to DB when match is fully completed
      if (state.status === 'COMPLETED') {
        this.persistenceService.persistMatch(state).catch(err => {
          this.logger.error(`Persistence failed for ${matchId}: ${err}`);
        });
      }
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

      this.logger.log(`Match ${matchId} started: ${matchInfo[0].username} vs ${matchInfo[1].username}`);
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
      const state = this.gameEngineService.getMatchState(data.matchId);
      if (state) {
        this.server.emit(`gameUpdate:${data.matchId}`, state);
      }
    }
  }

  // ── Rematch Flow ──

  @SubscribeMessage('requestRematch')
  handleRequestRematch(
    @MessageBody() data: { matchId: string; playerId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const players = this.gameEngineService.getMatchPlayers(data.matchId);
    if (!players) {
      client.emit('rematchError', { message: 'Match not found.' });
      return;
    }

    // Find opponent
    const opponentId = players.p1.playerId === data.playerId ? players.p2.playerId : players.p1.playerId;
    const opponentSocket = this.playerSockets.get(opponentId);

    if (!opponentSocket) {
      client.emit('rematchDeclined', { reason: 'Opponent disconnected.' });
      return;
    }

    // Store pending rematch
    this.pendingRematches.set(data.matchId, data.playerId);

    // Notify opponent
    this.server.to(opponentSocket).emit('rematchRequest', {
      matchId: data.matchId,
      fromUsername: players.p1.playerId === data.playerId ? players.p1.username : players.p2.username,
    });

    this.logger.log(`Rematch requested for match ${data.matchId} by ${data.playerId}`);
  }

  @SubscribeMessage('respondRematch')
  handleRespondRematch(
    @MessageBody() data: { matchId: string; playerId: string; accept: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const requesterId = this.pendingRematches.get(data.matchId);
    if (!requesterId) {
      client.emit('rematchError', { message: 'No pending rematch.' });
      return;
    }

    this.pendingRematches.delete(data.matchId);
    const requesterSocket = this.playerSockets.get(requesterId);

    if (!data.accept) {
      if (requesterSocket) this.server.to(requesterSocket).emit('rematchDeclined', { reason: 'Opponent declined.' });
      this.logger.log(`Rematch declined for match ${data.matchId}`);
      return;
    }

    // Accept → start new match
    const players = this.gameEngineService.getMatchPlayers(data.matchId);
    if (!players) return;

    const newMatch = this.gameEngineService.startMatch(players.p1, players.p2);
    const newMatchId = newMatch.matchId;

    const p1Socket = this.playerSockets.get(players.p1.playerId);
    const p2Socket = this.playerSockets.get(players.p2.playerId);

    if (p1Socket) this.server.to(p1Socket).emit('matchStarted', { matchId: newMatchId, opponent: players.p2.username, initialState: newMatch });
    if (p2Socket) this.server.to(p2Socket).emit('matchStarted', { matchId: newMatchId, opponent: players.p1.username, initialState: newMatch });

    this.logger.log(`Rematch accepted! New match ${newMatchId}`);
  }

  // ── History ──

  @SubscribeMessage('getHistory')
  handleGetHistory(
    @MessageBody() data: { playerId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const history = this.gameEngineService.getPlayerHistory(data.playerId);
    client.emit('historyData', history);
  }

  // Broadcast game updates
  broadcastGameUpdate(matchId: string, state: any) {
    this.server.emit(`gameUpdate:${matchId}`, state);
  }
}
