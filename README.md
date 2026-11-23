# multiplayer-game

Browser-based multiplayer trivia game (TypeScript, Colyseus, Svelte, PostgreSQL).

## Getting started

```bash
npm install
cp .env.example .env
npm run db:up    # PostgreSQL via Docker
npm run dev      # http://localhost:5173
```

Open two tabs: create a room in the first one, then join it from the second one using its code.

See [CLAUDE.md](CLAUDE.md) for the architecture, conventions and design decisions.
