import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface PlayerState {
  id: string;
  username: string;
  score: number;
  hasGuessedThisTick: boolean;
}

export interface MatchState {
  matchId: string;
  player1: PlayerState;
  player2: PlayerState;
  word: string;
  revealedTiles: boolean[];
  status: 'ONGOING' | 'COMPLETED';
  roundNumber: number;
}

export const useGame = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const [opponent, setOpponent] = useState<string | null>(null);
  const [matchState, setMatchState] = useState<MatchState | null>(null);
  const [isQueued, setIsQueued] = useState(false);
  const [playerId] = useState(() => Math.random().toString(36).substring(7));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('matchStarted', (data: { matchId: string; opponent: string; initialState: MatchState }) => {
      setMatchId(data.matchId);
      setOpponent(data.opponent);
      setMatchState(data.initialState); // Set the initial state immediately!
      setIsQueued(false);
      setError(null);
    });

    newSocket.on('queueStatus', (data: { status: string }) => {
      if (data.status === 'QUEUED') {
        setIsQueued(true);
      }
    });

    newSocket.on('guessResponse', (data: { isCorrect: boolean; message: string }) => {
      if (!data.isCorrect) {
        setError(data.message);
      } else {
        setError(null);
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socket && matchId) {
      const updateHandler = (state: MatchState) => {
        setMatchState(state);
      };
      
      socket.on(`gameUpdate:${matchId}`, updateHandler);
      return () => {
        socket.off(`gameUpdate:${matchId}`, updateHandler);
      };
    }
  }, [socket, matchId]);

  const joinQueue = (username: string) => {
    if (socket) {
      socket.emit('joinQueue', { playerId, username });
    }
  };

  const sendGuess = (guess: string) => {
    if (socket && matchId) {
      socket.emit('makeGuess', { matchId, playerId, guess });
      setError(null);
    }
  };

  return {
    matchId,
    opponent,
    matchState,
    isQueued,
    joinQueue,
    sendGuess,
    playerId,
    error,
  };
};
