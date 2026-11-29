FROM node:26-slim AS build
WORKDIR /app


COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY client/package.json client/

RUN npm ci --workspace=@mg/shared --workspace=@mg/server --include-workspace-root --no-audit --no-fund

COPY tsconfig.base.json ./
COPY shared/ shared/
COPY server/ server/
RUN npm run build -w @mg/shared && npm run build -w @mg/server

FROM node:26-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY client/package.json client/
# --omit=dev: skip devDependencies. @mg/shared is linked as a workspace.
# Known leftover: TypeScript (~24 MB) still gets installed, as an optional peer of @colyseus/schema (only used by its codegen tool). Removing it would
# need --omit=optional, which also drops msgpackr-extract, the native and faster decoder Colyseus uses for client messages. Not worth it for 24 MB of disk.
RUN npm ci --omit=dev --workspace=@mg/server --no-audit --no-fund \
 && npm cache clean --force

COPY --from=build /app/shared/dist shared/dist
COPY --from=build /app/server/dist server/dist

# user without root privileges
USER node  

EXPOSE 2567

# Start node directly (not `npm start`): node then receives the SIGTERM sent by `docker stop`, and Colyseus shuts the rooms down gracefully.
CMD ["node", "server/dist/index.js"]
