# Hidden Word Duel 🧩

Real-time multiplayer word guessing game built with Next.js and NestJS. Two players compete to guess a hidden word as its letters are progressively revealed over time.

## 🚀 Quick Start with Docker

The easiest way to run the full stack (Frontend, Backend, Database, and Prisma Studio) is using Docker Compose.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Launching the Application
1. **Prepare Environment**:
   ```bash
   cp .env.example .env
   ```
2. **Start Services**:
   ```bash
   docker compose up --build
   ```

3. **Access Services**:
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend API**: [http://localhost:3001](http://localhost:3001)
   - **Prisma Studio**: [http://localhost:5555](http://localhost:5555)

---

## 🛠 Tech Stack

- **Frontend**: Next.js 15, Socket.io-client, Tailwind CSS.
- **Backend**: NestJS, Socket.io, TypeScript.
- **Database**: PostgreSQL.
- **ORM**: Prisma (Schema generation & Studio).
- **Infrastructure**: Docker & Docker Compose.

## 🎮 Game Rules
1. Two players are matched automatically in a FIFO queue.
2. A random word is selected at the start of a match.
3. Every **15 seconds**, one random letter of the word is revealed.
4. The first player to type the correct word in the chat wins the round.
5. A match consists of 5 rounds.
6. The player with the most round wins takes the match!

---

## 🏗 Project Structure
```text
├── backend/          # NestJS application & Prisma schema
├── frontend/         # Next.js application & UI components
├── docker-compose.yml # Full environment orchestration
└── context.txt       # Project constraints and original roadmap
```

## 📝 License
MIT
