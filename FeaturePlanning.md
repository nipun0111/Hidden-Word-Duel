# Feature Planning: Hidden Word Duel 📝

This document outlines the core gameplay mechanics, matchmaking logic, and real-time state machine for the Hidden Word Duel platform.

## 👥 Matchmaking Logic
- **FIFO Queue**: Players enter a simple First-In-First-Out queue upon connecting.
- **Auto-Pairing**: As soon as two players are in the queue, a new `Match` is initialized.
- **Match State**: The match transitions from `PENDING` to `ONGOING` once both players are connected to the socket room.

## 🎮 Gameplay Mechanics
- **Word Reveal (The Tick)**:
  - Every **15 seconds**, the server identifies a random unrevealed letter in the hidden word.
  - The server emits a `letterRevealed` event to both players.
  - The reveal continues until the full word is shown or a correct guess is made.
- **Guessing**:
  - Players can submit guesses via the chat interface.
  - A guess is only validated if it matches the full hidden word (case-insensitive).
  - Guesses are processed in the order they arrive at the server.
- **Round End**:
  - A round ends immediately when a player guesses correctly or all letters are revealed.
  - The winner of the round gains 1 point.
- **Match End**:
  - The first player to win **3 out of 5 rounds** wins the match.
  - Total wins for the player are updated in the database.

## 🔄 Disconnect Handling
- **Graceful Exit**: If a player disconnects during a match, the server waits 30 seconds for a potential reconnection.
- **Auto-Win**: If the player does not reconnect, the match is awarded to the remaining player.
- **Clean up**: All in-memory state related to the match is purged after completion to ensure optimal server performance.

## 📅 Round Structure
1. `waiting_for_players`
2. `round_start` (3s countdown)
3. `active_guessing` (15s reveal ticks)
4. `round_summary` (5s transition)
5. `match_summary` (final results)
