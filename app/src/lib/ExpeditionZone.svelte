<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotZone, pilotCollectibles, collectibleById } from './content';
  import type { Draw } from './types';

  let revealing = $state(!!game.pendingReveal);
  let lastRevealed = $state<Draw | null>(null);

  function formatRemaining(ms: number): string {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  function startReveal(expeditionId: string) {
    game.claimExpedition(expeditionId);
    revealing = true;
    lastRevealed = null;
  }

  function revealOne() {
    lastRevealed = game.revealNext();
  }

  function closeReveal() {
    revealing = false;
    lastRevealed = null;
  }
</script>

<section class="card">
  <h2>{pilotZone.nom}</h2>
  <p class="muted">{pilotZone.type} — {pilotZone.region}</p>

  <div class="grid">
    {#each pilotCollectibles as c (c.id)}
      <div class="card">
        {#if game.placements[c.id]}
          <strong>{c.nomAffiche}</strong>
          <p class="muted">Rangé · doublons en réserve : {game.duplicates[c.id] ?? 0}</p>
        {:else if game.claimed[c.id]}
          <strong>{c.nomAffiche}</strong>
          <p class="muted">Trouvé, à ranger (onglet Collection)</p>
        {:else}
          <strong>???</strong>
          <p class="muted">Pas encore découvert</p>
        {/if}
      </div>
    {/each}
  </div>
</section>

{#if revealing || game.pendingReveal}
  <section class="card">
    <h3>Ouverture de la sacoche</h3>
    {#if lastRevealed}
      <p>
        {lastRevealed.isNewDiscovery ? 'Nouvelle découverte (à ranger) !' : 'Doublon trouvé :'}
        <strong>{collectibleById.get(lastRevealed.collectibleId)?.nomAffiche}</strong>
      </p>
    {:else}
      <p class="muted">Clique pour révéler ta trouvaille.</p>
    {/if}
    {#if game.pendingReveal && game.pendingReveal.length > 0}
      <button onclick={revealOne}>
        Révéler ({game.pendingReveal.length} restant{game.pendingReveal.length > 1 ? 's' : ''})
      </button>
    {:else}
      <button onclick={closeReveal}>Fermer</button>
    {/if}
  </section>
{:else}
  {#each game.expeditions as expedition (expedition.id)}
    <section class="card">
      {#if game.isExpeditionReady(expedition)}
        <p>La sacoche est prête !</p>
        <button onclick={() => startReveal(expedition.id)}>Ouvrir la sacoche</button>
      {:else}
        <p>Expédition en cours… retour dans {formatRemaining(game.expeditionRemainingMs(expedition))}</p>
      {/if}
    </section>
  {/each}

  {#if game.expeditions.length < game.maxConcurrentExpeditions}
    <button onclick={() => game.startExpedition()}>
      Lancer une expédition ({game.capacity} trouvailles)
    </button>
  {:else}
    <p class="muted">
      Toutes les expéditions sont occupées ({game.expeditions.length}/{game.maxConcurrentExpeditions}).
      Embauche un assistant (Boutique) pour en lancer plus à la fois.
    </p>
  {/if}
{/if}
