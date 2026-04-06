# Implementation Plan: Hidden Word Duel Architecture 🏗️

This document explains the technical implementation of the Hidden Word Duel platform, focusing on the real-time game engine, persistence strategy, and front-end integration.

## 🧠 Real-Time Service (In-Memory Engine)
- **Problem**: Direct database writes for every player guess or letter reveal (tick) would be a bottleneck for higher player counts.
- **Solution**: The `GameEngineService` in NestJS manages match states in an in-memory `Map<string, MatchState>`.
- **Logic**:
  - Ticks are handled using `setTimeout` with a **15-second interval**.
  - All temporary state (revealed tiles, player points per round) exists ONLY in memory.
  - This ensures sub-millisecond response times for player guesses.

## 💾 Persistence Strategy (Deferred Writes)
- **Round-End Cleanup**: Database writes ONLY happen when a round or a match concludes.
- **Match Record**: A new reach is saved when the match starts.
- **Round Record**: Individual round results are inserted into the `Round` table when each round ends.
- **Player Stats**: Upon match completion, the `totalWins` field in the `Player` model is incremented for the overall winner.

## 🔌 Socket.io Integration
- **Gateways**: The `GameGateway` handles all incoming WebSocket events (`joinMatch`, `guessWord`, `rematchRequest`).
- **Events**:
  - `matchMatched`: Emitted when two players are paired.
  - `roundStarted`: Notifies the frontend to show the countdown.
  - `letterRevealed`: Sends the updated revealed tiles every 15s.
  - `roundEnded`: Sends the round winner and final word.

## 🌐 Next.js Frontend
- **Real-Time Hook**: A custom `useGameSocket` hook manages the connection state and event listeners.
- **Bento Grid UI**: The UI is designed with a modern, responsive "Bento" layout to display the game board, player scores, and chat log clearly.
- **Client-Side Validation**: Basic sanitization of guesses is performed on the client before emitting to the server to reduce invalid traffic.

## 🛠 Prerequisites for Developers
- Node.js 18+ (if running locally without Docker).
- PostgreSQL 15.
- Prisma 5.x.
