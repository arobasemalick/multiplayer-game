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

## Production build

```bash
npm run build    # compiles shared, server and client into their dist/ folders
npm start        # runs the compiled server + serves the client on http://localhost:4173
```

## Docker image (game server)

Build from the repository root, since the server needs `shared/` and the lockfile:

```bash
docker build -f server/Dockerfile -t quiz-server .
docker run --rm -p 2567:2567 quiz-server
```