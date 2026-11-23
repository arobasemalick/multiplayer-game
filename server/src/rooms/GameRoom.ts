import { Room, ServerError, type Client } from "@colyseus/core";
import { MAX_PLAYERS, normalizeNickname, type JoinOptions } from "@mg/shared";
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

    this.state.players.set(client.sessionId, new Player({ id: client.sessionId, nickname }));

    if (!this.state.hostId) {
      this.state.hostId = client.sessionId;
    }
  }

  override onLeave(client: Client) {
    this.state.players.delete(client.sessionId);

    // If the host leaves, the oldest remaining player takes over. MapSchema keeps insertion order, so the first key is the oldest player.
    if (this.state.hostId === client.sessionId) {
      const [nextHostId] = this.state.players.keys();
      this.state.hostId = nextHostId ?? "";
    }
  }
}
