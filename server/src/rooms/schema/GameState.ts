import { schema, t, type SchemaType } from "@colyseus/schema";
import type { IGameState, IPlayer } from "@mg/shared";

/**
 * Schema classes: Colyseus watches these and automatically sends clients only what changed ("patches"). Only fields declared with `t.xxx()` are
 * synchronized.
 */

export const Player = schema(
  {
    id: t.string(),
    nickname: t.string(),
    connected: t.boolean(),
  },
  "Player",
);
export type Player = SchemaType<typeof Player>;

export const GameState = schema(
  {
    code: t.string(),
    hostId: t.string(),
    players: t.map(Player),
  },
  "GameState",
);
export type GameState = SchemaType<typeof GameState>;

/*
 * Compile-time guard: if the Schema classes and the @mg/shared interfaces drift apart (renamed field, changed type…), these lines stop compiling
 * and `npm run typecheck` reports it.
 */
type AssertAssignable<_A extends B, B> = true;
export type _PlayerMatchesShared = AssertAssignable<Player, IPlayer>;
export type _StateMatchesShared = AssertAssignable<GameState, IGameState>;
