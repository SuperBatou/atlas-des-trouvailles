<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotZone, pilotCollectibles } from './content';
  import Icon from './Icon.svelte';
  import SpecimenCard from './SpecimenCard.svelte';
  import type { Draw } from './types';

  // Historique visuel de la révélation en cours (façon booster) ; perdu si la page est
  // rechargée en plein milieu, le reste de la file (game.pendingReveal) continue sans
  // problème mais la rangée déjà révélée ne réapparaît pas.
  let revealedDraws = $state<Draw[]>([]);

  function cardStateFor(collectibleId: string): 'locked' | 'claimed' | 'placed' {
    if (game.placements[collectibleId]) return 'placed';
    if (game.claimed[collectibleId]) return 'claimed';
    return 'locked';
  }

  function formatRemaining(ms: number): string {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  function startReveal(expeditionId: string) {
    revealedDraws = [];
    game.claimExpedition(expeditionId);
  }

  function revealOne() {
    const draw = game.revealNext();
    if (draw) revealedDraws = [...revealedDraws, draw];
  }

  function closeReveal() {
    revealedDraws = [];
  }
</script>

<section class="card">
  <h2><Icon name="map" /> {pilotZone.nom}</h2>
  <p class="muted">{pilotZone.type} — {pilotZone.region}</p>
  <p class="muted">
    {pilotCollectibles.filter((c) => game.placements[c.id]).length} / {pilotCollectibles.length}
    trouvailles connues de cette zone
  </p>

  <div class="card-grid">
    {#each pilotCollectibles as c (c.id)}
      <SpecimenCard
        collectibleId={c.id}
        state={cardStateFor(c.id)}
        duplicates={game.duplicates[c.id] ?? 0}
      />
    {/each}
  </div>
</section>

{#if game.pendingReveal || revealedDraws.length > 0}
  <section class="card reveal-card">
    <h3><Icon name="sparkle" /> Ouverture façon booster</h3>
    <p class="muted">Du plus commun au plus rare — la dernière carte est la plus précieuse.</p>
    <div class="booster-row">
      {#each revealedDraws as draw, i (draw.collectibleId + '-' + i)}
        <div class="anim-pop">
          <SpecimenCard collectibleId={draw.collectibleId} state={cardStateFor(draw.collectibleId)} compact />
        </div>
      {/each}
      {#if game.pendingReveal && game.pendingReveal.length > 0}
        <button class="mystery-slot" onclick={revealOne} aria-label="Révéler la trouvaille suivante">
          <Icon name="sparkle" size={22} />
          <span>Révéler</span>
        </button>
        {#each Array(game.pendingReveal.length - 1) as _, i (i)}
          <div class="mystery-slot dim" aria-hidden="true">
            <Icon name="search" size={16} />
          </div>
        {/each}
      {/if}
    </div>
    {#if !game.pendingReveal}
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
  .card-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
  }

  .reveal-card {
    background: var(--papier-blanc);
    border-color: var(--ambre);
  }

  .booster-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin: 14px 0;
  }

  .mystery-slot {
    all: unset;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: 112px;
    aspect-ratio: 5 / 7;
    border-radius: var(--radius-md);
    border: 3px dashed var(--ambre);
    color: var(--ambre-dark);
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
    background: repeating-linear-gradient(45deg, var(--papier-carte) 0 10px, var(--papier) 10px 20px);
  }
  .mystery-slot:hover {
    background: var(--papier-carte);
  }
  .mystery-slot.dim {
    cursor: default;
    opacity: 0.5;
    border-style: solid;
    border-color: var(--papier-fonce);
    color: var(--texte-doux);
  }

  .timer {
    color: var(--terre-cuite-dark);
    font-variant-numeric: tabular-nums;
  }
</style>
