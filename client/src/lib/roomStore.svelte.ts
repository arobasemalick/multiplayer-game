import type { Room } from "@colyseus/sdk";
import { GAME_ROOM_NAME, type IGameState, type IPlayer, type JoinOptions } from "@mg/shared";
import { colyseus } from "./colyseus.ts";

/**
 * Bridges the Colyseus state and the Svelte UI.
 *
 * Colyseus updates `room.state` on its own whenever the server sends a patch, but Svelte does not "see" those mutations. 
 * So on every `onStateChange` we copy what the UI needs into `$state` fields (Svelte 5 runes), which triggers a re-render.
 *
 * The client NEVER mutates this state itself: it only displays it.
 */
class RoomStore {
  room = $state<Room<any, IGameState> | null>(null);
  code = $state("");
  hostId = $state("");
  players = $state<IPlayer[]>([]);
  /** Message shown when we get kicked out of the room (server stopped, network…). */
  disconnectReason = $state("");

  get mySessionId(): string {
    return this.room?.sessionId ?? "";
  }

  async create(options: JoinOptions) {
    this.attach(await colyseus.create<IGameState>(GAME_ROOM_NAME, options));
  }

  async join(code: string, options: JoinOptions) {
    this.attach(await colyseus.joinById<IGameState>(code.trim().toUpperCase(), options));
  }

  async leave() {
    await this.room?.leave();
  }

  private attach(room: Room<any, IGameState>) {
    this.room = room;
    this.disconnectReason = "";

    room.onStateChange((state) => {
      this.code = state.code;
      this.hostId = state.hostId;
      // Copy into an array of plain objects: those are what Svelte tracks.
      this.players = [...state.players.values()].map((p) => ({ id: p.id, nickname: p.nickname }));
    });

    room.onLeave((code) => {
      // 1000 = voluntary leave (the "leave" button).
      if (code !== 1000) this.disconnectReason = `Connexion au salon perdue (code ${code}).`;
      this.room = null;
      this.code = "";
      this.hostId = "";
      this.players = [];
    });
  }
}

export const roomStore = new RoomStore();
