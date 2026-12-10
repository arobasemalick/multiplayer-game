import assert from "node:assert/strict";
import { Client, type Room } from "@colyseus/sdk";
import { GAME_ROOM_NAME, ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, type IGameState } from "@mg/shared";

const url = process.argv[2] ?? "http://localhost:8080/colyseus";
const TIMEOUT_MS = 5_000;

/** Verifies `predicate` every 50ms until it returns true, or throws after TIMEOUT_MS. */
async function waitFor(what: string, predicate: () => boolean): Promise<void> {
  const deadline = Date.now() + TIMEOUT_MS;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error(`Timed out waiting for: ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

function nicknames(room: Room<any, IGameState>): string[] {
  return [...room.state.players.values()].map((p) => p.nickname);
}

/** Expects `action` to be rejected by the server with the right code */
async function expectRejected(what: string, code: number, action: () => Promise<unknown>) {
  await assert.rejects(action, (error: { code?: number }) => {
    assert.equal(error.code, code, `${what}: expected error code ${code}, got ${error.code}`);
    return true;
  });
}

async function step(name: string, run: () => Promise<void>) {
  await run();
  console.log(`✔ ${name}`);
}

console.log(`Smoke test against ${url}`);

let alice: Room<any, IGameState>;
let bob: Room<any, IGameState>;

await step("create a room and get a 4-letter code", async () => {
  alice = await new Client(url).create<IGameState>(GAME_ROOM_NAME, { nickname: "Alice" });
  await waitFor("room code in state", () => alice.state.code === alice.roomId);
  assert.match(alice.roomId, new RegExp(`^[${ROOM_CODE_ALPHABET}]{${ROOM_CODE_LENGTH}}$`));
});

await step("join the room by its code, both players see each other", async () => {
  bob = await new Client(url).joinById<IGameState>(alice.roomId, { nickname: "Bob" });
  await waitFor("2 players on both sides", () => alice.state.players.size === 2 && bob.state.players.size === 2);
  assert.deepEqual(nicknames(alice), ["Alice", "Bob"]);
  assert.deepEqual(nicknames(bob), ["Alice", "Bob"]);
  assert.equal(bob.state.hostId, alice.sessionId, "the room creator is the host");
});

await step("reject an invalid nickname", async () => {
  await expectRejected("blank nickname", 400, () =>
    new Client(url).joinById(alice.roomId, { nickname: "   " }),
  );
});

await step("reject an unknown room code", async () => {
  // Codes never contain an I or an O, so this one cannot exist.
  await expectRejected("unknown code", 522, () => new Client(url).joinById("OIIO", { nickname: "Eve" }));
});

await step("keep a dropped player's seat, then let them back in", async () => {
  const token = bob.reconnectionToken;
  // Simulate a closed tab: cut the connection without consent, and no automatic retry from the SDK.
  bob.reconnection.enabled = false;
  await bob.leave(false);
  await waitFor("Bob shown as disconnected", () => alice.state.players.get(bob.sessionId)?.connected === false);

  // Like after a page reload: a brand new client comes back with the saved token.
  const bobAgain = await new Client(url).reconnect<IGameState>(token);
  assert.equal(bobAgain.sessionId, bob.sessionId, "same seat after reconnecting");
  await waitFor("Bob connected again", () => alice.state.players.get(bob.sessionId)?.connected === true);
  bob = bobAgain;
});

await step("hand the host role over when the host leaves", async () => {
  await alice.leave();
  await waitFor("Alice gone from Bob's view", () => bob.state.players.size === 1);
  assert.equal(bob.state.hostId, bob.sessionId);
  await bob.leave();
});

console.log("Smoke test passed");
process.exit(0);
