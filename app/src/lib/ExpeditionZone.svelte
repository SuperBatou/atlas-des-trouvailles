<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotZone, pilotCollectibles, collectibleById } from './content';
  import Icon from './Icon.svelte';
  import type { Draw } from './types';

  const CATEGORY_ICON = { feuille: 'leaf', plume: 'feather', insecte: 'bug' } as const;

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
  <h2><Icon name="map" /> {pilotZone.nom}</h2>
  <p class="muted">{pilotZone.type} — {pilotZone.region}</p>

  <div class="grid">
    {#each pilotCollectibles as c (c.id)}
      <div class="card slot" class:slot-done={game.placements[c.id]} class:slot-claimed={!game.placements[c.id] && game.claimed[c.id]}>
        <span class="slot-icon"><Icon name={CATEGORY_ICON[c.categorie]} size={22} /></span>
        {#if game.placements[c.id]}
          <strong>{c.nomAffiche}</strong>
          <p class="muted">Rangé · doublons : {game.duplicates[c.id] ?? 0}</p>
        {:else if game.claimed[c.id]}
          <strong>{c.nomAffiche}</strong>
          <p class="muted">Trouvé, à ranger (Collection)</p>
        {:else}
          <strong>???</strong>
          <p class="muted">Pas encore découvert</p>
        {/if}
      </div>
    {/each}
  </div>
</section>

{#if revealing || game.pendingReveal}
  <section class="card reveal-card">
    <h3><Icon name="sparkle" /> Ouverture de la sacoche</h3>
    <div class="reveal-stage">
      {#if lastRevealed}
        {@const c = collectibleById.get(lastRevealed.collectibleId)}
        <div class="reveal-result anim-sparkle">
          <span class="reveal-icon" class:is-new={lastRevealed.isNewDiscovery}>
            <Icon name={c ? CATEGORY_ICON[c.categorie] : 'leaf'} size={30} />
          </span>
          <div>
            <p class="reveal-label">
              {lastRevealed.isNewDiscovery ? 'Nouvelle découverte (à ranger) !' : 'Doublon trouvé'}
            </p>
            <strong>{c?.nomAffiche}</strong>
          </div>
        </div>
      {:else}
        <p class="muted">Clique pour révéler ta trouvaille.</p>
      {/if}
    </div>
    {#if game.pendingReveal && game.pendingReveal.length > 0}
      <button onclick={revealOne}>
        <Icon name="sparkle" size={16} />
        Révéler ({game.pendingReveal.length} restant{game.pendingReveal.length > 1 ? 's' : ''})
      </button>
    {:else}
      <button class="secondary" onclick={closeReveal}>Fermer</button>
    {/if}
  </section>
{:else}
  {#each game.expeditions as expedition (expedition.id)}
    <section class="card">
      {#if game.isExpeditionReady(expedition)}
        <p class="row-wrap"><Icon name="sparkle" /> La sacoche est prête !</p>
        <button onclick={() => startReveal(expedition.id)}>Ouvrir la sacoche</button>
      {:else}
        <p class="muted row-wrap">
          <Icon name="map" size={16} /> Expédition en cours… retour dans
          <strong class="timer">{formatRemaining(game.expeditionRemainingMs(expedition))}</strong>
        </p>
      {/if}
    </section>
  {/each}

  {#if game.expeditions.length < game.maxConcurrentExpeditions}
    <button onclick={() => game.startExpedition()}>
      <Icon name="map" size={16} />
      Lancer une expédition ({game.capacity} trouvailles)
    </button>
  {:else}
    <p class="muted">
      Toutes les expéditions sont occupées ({game.expeditions.length}/{game.maxConcurrentExpeditions}).
      Embauche un assistant (Boutique) pour en lancer plus à la fois.
    </p>
  {/if}
{/if}

<style>
  .slot {
    text-align: center;
    position: relative;
    padding-top: 22px;
  }
  .slot-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--papier-carte);
    color: var(--texte-doux);
    margin-bottom: 8px;
  }
  .slot-done .slot-icon {
    background: var(--vert-tendre);
    color: white;
  }
  .slot-claimed .slot-icon {
    background: var(--ambre);
    color: #3a2a0a;
  }

  .reveal-card {
    background: var(--papier-blanc);
    border-color: var(--ambre);
  }
  .reveal-stage {
    min-height: 72px;
    display: flex;
    align-items: center;
    margin: 10px 0 14px;
  }
  .reveal-result {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .reveal-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--papier-carte);
    color: var(--vert-foret);
    flex-shrink: 0;
  }
  .reveal-icon.is-new {
    background: var(--ambre);
    color: #3a2a0a;
  }
  .reveal-label {
    margin: 0;
    font-size: 0.85rem;
    color: var(--texte-doux);
  }
  .timer {
    color: var(--terre-cuite-dark);
    font-variant-numeric: tabular-nums;
  }
</style>
