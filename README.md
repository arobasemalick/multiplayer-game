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

## Production stack (Docker Compose)

Nginx serves the client and proxies `/colyseus` to the game server; the server and PostgreSQL are not exposed outside the stack.

```bash
npm run prod:up      # builds the images and starts web + server + postgres
                     # → http://localhost:8080 (WEB_PORT in .env)
npm run prod:logs    # follow the logs of every service
npm run prod:down    # stop and remove the containers (data volume is kept)
```

## Smoke test

Plays a short two-player session (create, join by code, invalid inputs, host handover) against a running stack:

```bash
npm run smoke                                     # production stack, http://localhost:8080
npm run smoke -- http://localhost:5173/colyseus   # dev stack (npm run dev)
```

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main` and on
every pull request:

- **Typecheck & build**: `npm ci`, `npm run typecheck`, `npm run build`
- **Docker stack smoke test**: builds the production images, starts the stack and runs the smoke test through Nginx
