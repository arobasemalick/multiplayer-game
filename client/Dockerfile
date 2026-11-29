FROM node:26-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY client/package.json client/

RUN npm ci --workspace=@mg/shared --workspace=@mg/client --include-workspace-root --no-audit --no-fund

# Vite reads @mg/shared from its TypeScript sources, so shared needs no build.
# It still needs tsconfig.base.json: shared/tsconfig.json extends it.
COPY tsconfig.base.json ./
COPY shared/ shared/
COPY client/ client/
RUN npm run build -w @mg/client


FROM nginx:1.30-alpine AS runtime
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/dist /usr/share/nginx/html
