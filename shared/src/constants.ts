export const GAME_ROOM_NAME = "game";

export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 8;

/** Length of the room code players type in (e.g. "KBZT"). */
export const ROOM_CODE_LENGTH = 4;

/**
 * Letters allowed in a room code.
 * I and O are left out: they are too easily confused with 1 and 0
 * when players read the code out loud to each other.
 */
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ";

export const NICKNAME_MIN_LENGTH = 1;
export const NICKNAME_MAX_LENGTH = 16;

/** How long a dropped player keeps their seat (nickname, host role…) while trying to come back. */
export const RECONNECTION_TIMEOUT_SECONDS = 30;
