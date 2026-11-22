import { NICKNAME_MAX_LENGTH, NICKNAME_MIN_LENGTH } from "./constants.ts";

export function normalizeNickname(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const nickname = raw.trim().replace(/\s+/g, " ");
  if (nickname.length < NICKNAME_MIN_LENGTH || nickname.length > NICKNAME_MAX_LENGTH) {
    return null;
  }
  return nickname;
}
