import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { GAME_ROOM_NAME } from "@mg/shared";
import { GameRoom } from "./rooms/GameRoom.ts";

const port = Number(process.env.SERVER_PORT ?? 2567);

const server = new Server({
  transport: new WebSocketTransport(),
});

server.define(GAME_ROOM_NAME, GameRoom);

await server.listen(port);
console.log(`Colyseus server listening on ws://localhost:${port}`);
