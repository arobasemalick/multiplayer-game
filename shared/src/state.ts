export interface IPlayer {
  /** The player's Colyseus sessionId, unique within the room. */
  id: string;
  nickname: string;
  /** False while the player is dropped and may still reconnect (see RECONNECTION_TIMEOUT_SECONDS). */
  connected: boolean;
}

export interface IGameState {
  /** 4-letter code, identical to the Colyseus roomId. */
  code: string;
  /** sessionId of the host (who will pick the language, start the game…). */
  hostId: string;
  /**
   * Players keyed by sessionId. Read-only: only the server mutates the state, the client just displays it.
   */
  players: ReadonlyMap<string, IPlayer>;
}
