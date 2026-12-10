import { Room, ServerError, type Client } from "@colyseus/core";
import { MAX_PLAYERS, normalizeNickname, RECONNECTION_TIMEOUT_SECONDS, type JoinOptions } from "@mg/shared";
import { GameState, Player } from "./schema/GameState.ts";
import { generateUniqueRoomCode } from "../utils/roomCode.ts";

export class GameRoom extends Room<{ state: GameState }> {
  override maxClients = MAX_PLAYERS;
  override state = new GameState();

  override async onCreate() {
    // The 4-letter code IS the room id, so the client can join with `client.joinById(code)` without any lookup table.
    this.roomId = await generateUniqueRoomCode();
    this.state.code = this.roomId;

    // Private = hidden from room listings and skipped by automatic matchmaking (`joinOrCreate`). The only way in is knowing the code.
    await this.setPrivate(true);
  }

  override onJoin(client: Client, options: JoinOptions) {
    // Authoritative server: never trust what the client sends, even if the UI already validated the nickname.
    const nickname = normalizeNickname(options?.nickname);
    if (!nickname) {
      // User-facing message: stays in French until i18n lands.
      throw new ServerError(400, "Pseudo invalide");
    }

    this.state.players.set(client.sessionId, new Player({ id: client.sessionId, nickname, connected: true }));

    if (!this.state.hostId) {
      this.state.hostId = client.sessionId;
    }
  }

  /**
   * The connection dropped without the player asking to leave (network loss, page reload…): keep their seat for a while instead of removing them.
   * If they come back in time, `onReconnect` runs; otherwise Colyseus calls `onLeave` once the delay is over.
   */
  override onDrop(client: Client) {
    const player = this.state.players.get(client.sessionId);
    // Also called for a client rejected by onJoin (invalid nickname…): it never got a seat, so there is nothing to keep.
    if (!player) return;

    player.connected = false;
    // Not awaited: Colyseus itself handles the outcome (onReconnect, or onLeave after the delay). The catch only silences the
    // rejection on timeout or room shutdown: an unhandled rejection would crash the whole server process.
    this.allowReconnection(client, RECONNECTION_TIMEOUT_SECONDS).catch(() => {});
  }

  override onReconnect(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (player) player.connected = true;
  }

  /** The player is gone for good: clicked "leave", or did not come back in time after a drop. */
  override onLeave(client: Client) {
    this.state.players.delete(client.sessionId);

    // If the host leaves, the oldest remaining player takes over. MapSchema keeps insertion order, so the first key is the oldest player.
    if (this.state.hostId === client.sessionId) {
      const [nextHostId] = this.state.players.keys();
      this.state.hostId = nextHostId ?? "";
    }
  }
}
