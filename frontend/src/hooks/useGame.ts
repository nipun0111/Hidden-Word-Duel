import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface PlayerState {
  id: string;
  username: string;
  score: number;
  hasGuessedThisTick: boolean;
}

export interface RoundResult {
  roundNumber: number;
  word: string;
  winnerId: string | null;
  winnerUsername: string | null;
}

export interface MatchState {
  matchId: string;
  player1: PlayerState;
  player2: PlayerState;
  word: string;
  revealedTiles: boolean[];
  status: 'ONGOING' | 'ROUND_OVER' | 'COMPLETED';
  roundNumber: number;
  totalRounds: number;
  roundHistory: RoundResult[];
}

export type ViewPage = 'lobby' | 'game' | 'rules' | 'history';

export const useGame = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const [opponent, setOpponent] = useState<string | null>(null);
  const [matchState, setMatchState] = useState<MatchState | null>(null);
  const [isQueued, setIsQueued] = useState(false);
  const [playerId] = useState(() => Math.random().toString(36).substring(7));
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewPage>('lobby');

  // Rematch state
  const [rematchRequest, setRematchRequest] = useState<{ matchId: string; fromUsername: string } | null>(null);
  const [rematchStatus, setRematchStatus] = useState<'idle' | 'pending' | 'declined'>('idle');

  // History
  const [matchHistory, setMatchHistory] = useState<MatchState[]>([]);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('matchStarted', (data: { matchId: string; opponent: string; initialState: MatchState }) => {
      setMatchId(data.matchId);
      setOpponent(data.opponent);
      setMatchState(data.initialState);
      setIsQueued(false);
      setError(null);
      setCurrentView('game');
      setRematchStatus('idle');
      setRematchRequest(null);
    });

    newSocket.on('queueStatus', (data: { status: string }) => {
      if (data.status === 'QUEUED') setIsQueued(true);
    });

    newSocket.on('guessResponse', (data: { isCorrect: boolean; message: string }) => {
      if (!data.isCorrect) setError(data.message);
      else setError(null);
    });

    // Rematch events
    newSocket.on('rematchRequest', (data: { matchId: string; fromUsername: string }) => {
      setRematchRequest(data);
    });

    newSocket.on('rematchDeclined', () => {
      setRematchStatus('declined');
      setTimeout(() => setRematchStatus('idle'), 3000);
    });

    // History
    newSocket.on('historyData', (data: MatchState[]) => {
      setMatchHistory(data);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Listen for game updates per match
  useEffect(() => {
    if (socket && matchId) {
      const handler = (state: MatchState) => setMatchState(state);
      socket.on(`gameUpdate:${matchId}`, handler);
      return () => { socket.off(`gameUpdate:${matchId}`, handler); };
    }
  }, [socket, matchId]);

  const joinQueue = useCallback((name: string) => {
    if (socket) {
      setUsername(name);
      socket.emit('joinQueue', { playerId, username: name });
    }
  }, [socket, playerId]);

  const sendGuess = useCallback((guess: string) => {
    if (socket && matchId) {
      socket.emit('makeGuess', { matchId, playerId, guess });
      setError(null);
    }
  }, [socket, matchId, playerId]);

  const requestRematch = useCallback(() => {
    if (socket && matchId) {
      socket.emit('requestRematch', { matchId, playerId });
      setRematchStatus('pending');
    }
  }, [socket, matchId, playerId]);

  const respondRematch = useCallback((accept: boolean) => {
    if (socket && rematchRequest) {
      socket.emit('respondRematch', { matchId: rematchRequest.matchId, playerId, accept });
      setRematchRequest(null);
    }
  }, [socket, rematchRequest, playerId]);

  const fetchHistory = useCallback(() => {
    if (socket) {
      socket.emit('getHistory', { playerId });
    }
  }, [socket, playerId]);

  const goToLobby = useCallback(() => {
    setMatchId(null);
    setMatchState(null);
    setOpponent(null);
    setIsQueued(false);
    setError(null);
    setRematchStatus('idle');
    setRematchRequest(null);
    setCurrentView('lobby');
  }, []);

  return {
    matchId,
    opponent,
    matchState,
    isQueued,
    joinQueue,
    sendGuess,
    playerId,
    username,
    error,
    currentView,
    setCurrentView,
    // Rematch
    rematchRequest,
    rematchStatus,
    requestRematch,
    respondRematch,
    // History
    matchHistory,
    fetchHistory,
    // Navigation
    goToLobby,
  };
};
