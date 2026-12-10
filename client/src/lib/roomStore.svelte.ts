import { CloseCode, type Room } from "@colyseus/sdk";
import { GAME_ROOM_NAME, type IGameState, type IPlayer, type JoinOptions } from "@mg/shared";
import { colyseus } from "./colyseus.ts";

/**
 * Where the reconnection token survives a page reload. sessionStorage is per tab: two tabs on the same
 * machine stay two different players (localStorage would make them fight over the same seat).
 */
const TOKEN_KEY = "mg:reconnectionToken";

/** Storage can be unavailable (private mode, blocked site data): reconnection after a reload is then just skipped. */
const tokenStorage = {
  get: () => {
    try {
      return sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token: string) => {
    try {
      sessionStorage.setItem(TOKEN_KEY, token);
    } catch {}
  },
  clear: () => {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
  },
};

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
  /** True while trying to get back into the room after a page reload. */
  restoring = $state(false);
  /** True while the SDK retries on its own after a network drop. */
  reconnecting = $state(false);

  get mySessionId(): string {
    return this.room?.sessionId ?? "";
  }

  async create(options: JoinOptions) {
    this.attach(await colyseus.create<IGameState>(GAME_ROOM_NAME, options));
  }

  async join(code: string, options: JoinOptions) {
    this.attach(await colyseus.joinById<IGameState>(code.trim().toUpperCase(), options));
  }

  /** After a page reload: if this tab was in a room, try to take our seat back. */
  async restore() {
    const token = tokenStorage.get();
    if (!token) return;

    this.restoring = true;
    try {
      this.attach(await colyseus.reconnect<IGameState>(token));
    } catch {
      // Too late (seat released) or the server restarted: start over from the home screen.
      tokenStorage.clear();
    } finally {
      this.restoring = false;
    }
  }

  async leave() {
    // Leaving on purpose: nothing to come back to after a reload.
    tokenStorage.clear();
    await this.room?.leave();
  }

  private attach(room: Room<any, IGameState>) {
    this.room = room;
    this.disconnectReason = "";
    tokenStorage.set(room.reconnectionToken);

    room.onStateChange((state) => {
      this.code = state.code;
      this.hostId = state.hostId;
      // Copy into an array of plain objects: those are what Svelte tracks.
      this.players = [...state.players.values()].map((p) => ({ id: p.id, nickname: p.nickname, connected: p.connected }));
    });

    // Network drop: the SDK retries by itself, we only tell the player.
    room.onDrop(() => {
      this.reconnecting = true;
    });

    room.onReconnect(() => {
      this.reconnecting = false;
      // The server hands out a new token on every (re)connection.
      tokenStorage.set(room.reconnectionToken);
    });

    room.onLeave((code) => {
      if (code !== CloseCode.CONSENTED) this.disconnectReason = `Connexion au salon perdue (code ${code}).`;
      this.room = null;
      this.reconnecting = false;
      this.code = "";
      this.hostId = "";
      this.players = [];
    });
  }
}

export const roomStore = new RoomStore();
