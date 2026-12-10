<script lang="ts">
  import { roomStore } from "./lib/roomStore.svelte.ts";
  import Home from "./screens/Home.svelte";
  import Lobby from "./screens/Lobby.svelte";
</script>

<main>
  {#if roomStore.restoring}
    <p>Reconnexion au salon…</p>
  {:else if roomStore.room}
    <Lobby />
  {:else}
    <Home />
  {/if}
</main>
