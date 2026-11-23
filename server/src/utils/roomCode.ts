import { matchMaker } from "@colyseus/core";
import { randomInt } from "node:crypto";
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from "@mg/shared";

function randomCode(): string {
  let code = "";
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)];
  }
  return code;
}

/**
 * Picks a 4-letter code that no open room is using.
 *
 * 24^4 ≈ 330,000 combinations: collisions are rare, but we still check. The attempt limit prevents an infinite loop in the (theoretical) case
 * where nearly every code is taken.
 */
export async function generateUniqueRoomCode(maxAttempts = 50): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = randomCode();
    const existing = await matchMaker.getRoomById(code);
    if (!existing) return code;
  }
  throw new Error("Could not generate a unique room code");
}
