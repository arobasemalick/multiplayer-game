<script lang="ts">
  import { normalizeNickname, ROOM_CODE_LENGTH, NICKNAME_MAX_LENGTH } from "@mg/shared";
  import { roomStore } from "../lib/roomStore.svelte.ts";

  let nickname = $state("");
  let code = $state("");
  let pending = $state(false);
  let error = $state("");

  // Client-side validation is just for comfort (disabled button). The server checks again.
  const validNickname = $derived(normalizeNickname(nickname));
  const validCode = $derived(code.trim().length === ROOM_CODE_LENGTH);

  async function run(action: () => Promise<void>) {
    pending = true;
    error = "";
    try {
      await action();
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      pending = false;
    }
  }

  const createRoom = () => run(() => roomStore.create({ nickname: validNickname! }));
  const joinRoom = () => run(() => roomStore.join(code, { nickname: validNickname! }));
</script>

<h1>Quiz multijoueur</h1>

{#if roomStore.disconnectReason}
  <p class="error">{roomStore.disconnectReason}</p>
{/if}

<label>
  Pseudo
  <input bind:value={nickname} maxlength={NICKNAME_MAX_LENGTH} placeholder="Ton pseudo" />
</label>

<button onclick={createRoom} disabled={!validNickname || pending}>Créer un salon</button>

<form
  class="join"
  onsubmit={(e) => {
    e.preventDefault();
    joinRoom();
  }}
>
  <input
    bind:value={code}
    maxlength={ROOM_CODE_LENGTH}
    placeholder="CODE"
    autocapitalize="characters"
    style="text-transform: uppercase"
  />
  <button type="submit" disabled={!validNickname || !validCode || pending}>Rejoindre</button>
</form>

{#if error}
  <p class="error">{error}</p>
{/if}

<style>
  label {
    display: grid;
    gap: 0.4rem;
  }
  .join {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.5rem;
  }
</style>
