<script lang="ts">
  import { MAX_PLAYERS } from "@mg/shared";
  import { roomStore } from "../lib/roomStore.svelte.ts";
</script>

{#if roomStore.reconnecting}
  <p class="banner">Connexion perdue, reconnexion en cours…</p>
{/if}

<header>
  <p>Code du salon</p>
  <h1 class="code">{roomStore.code}</h1>
  <p class="hint">Partage ce code pour inviter d'autres joueurs.</p>
</header>

<section>
  <h2>Joueurs ({roomStore.players.length}/{MAX_PLAYERS})</h2>
  <ul>
    {#each roomStore.players as player (player.id)}
      <li class:offline={!player.connected}>
        {player.nickname}
        {#if player.id === roomStore.hostId}<span class="badge">hôte</span>{/if}
        {#if player.id === roomStore.mySessionId}<span class="badge me">toi</span>{/if}
        {#if !player.connected}<span class="badge">déconnecté</span>{/if}
      </li>
    {/each}
  </ul>
</section>

<button onclick={() => roomStore.leave()}>Quitter le salon</button>

<style>
  header {
    text-align: center;
  }
  .code {
    font-size: 3rem;
    letter-spacing: 0.4em;
    margin: 0.25rem 0;
  }
  .hint {
    color: #6e6e73;
  }
  ul {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }
  li {
    background: white;
    padding: 0.6rem 0.8rem;
    border-radius: 0.5rem;
  }
  .badge {
    font-size: 0.75rem;
    background: #ffd60a;
    border-radius: 999px;
    padding: 0.1rem 0.5rem;
    margin-left: 0.4rem;
  }
  li.offline {
    opacity: 0.5;
  }
  .banner {
    background: #ffd60a;
    padding: 0.5rem 0.8rem;
    border-radius: 0.5rem;
    text-align: center;
  }
  .badge.me {
    background: #d1e7ff;
  }
</style>
