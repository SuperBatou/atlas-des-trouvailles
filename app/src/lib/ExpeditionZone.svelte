<script lang="ts">
  import { game } from './gameState.svelte';
  import { zoneById, collectiblesForZone } from './content';
  import Icon from './Icon.svelte';
  import SpecimenCard from './SpecimenCard.svelte';
  import BoosterModal from './BoosterModal.svelte';

  let { zoneId }: { zoneId: string } = $props();

  const zone = $derived(zoneById.get(zoneId));
  const zoneCollectibles = $derived(collectiblesForZone(zoneId));
  const zoneExpeditions = $derived(game.expeditions.filter((e) => e.zoneId === zoneId));

  let showBoosterModal = $state(!!game.pendingReveal);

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
    game.claimExpedition(expeditionId);
    showBoosterModal = true;
  }

  function closeBooster() {
    showBoosterModal = false;
  }
</script>

{#if zone}
  <section class="card">
    <h2><Icon name="map" /> {zone.nom}</h2>
    <p class="muted">{zone.type} — {zone.region}</p>
    <p class="muted">
      {zoneCollectibles.filter((c) => game.placements[c.id]).length} / {zoneCollectibles.length}
      trouvailles connues de cette zone
    </p>

    <div class="card-grid">
      {#each zoneCollectibles as c (c.id)}
        <SpecimenCard
          collectibleId={c.id}
          state={cardStateFor(c.id)}
          duplicates={game.duplicates[c.id] ?? 0}
          {zoneId}
        />
      {/each}
    </div>
  </section>

  {#each zoneExpeditions as expedition (expedition.id)}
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
    <button onclick={() => game.startExpedition(zoneId)}>
      <Icon name="map" size={16} />
      Lancer une expédition ({game.capacity} trouvailles)
    </button>
  {:else}
    <p class="muted">
      Toutes les expéditions sont occupées ({game.expeditions.length}/{game.maxConcurrentExpeditions}).
      Embauche un assistant (Boutique) pour en lancer plus à la fois.
    </p>
  {/if}

  {#if showBoosterModal}
    <BoosterModal onClose={closeBooster} {zoneId} />
  {/if}
{/if}

<style>
  .card-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
  }

  .timer {
    color: var(--terre-cuite-dark);
    font-variant-numeric: tabular-nums;
  }
</style>
