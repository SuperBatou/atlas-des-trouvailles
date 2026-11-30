<script lang="ts">
  import { game } from './gameState.svelte';
  import { zoneById, collectiblesForZone } from './content';
  import { expeditionClickReductionMs } from './economy';
  import Icon from './Icon.svelte';
  import BoosterModal from './BoosterModal.svelte';

  let { zoneId }: { zoneId: string } = $props();

  const zone = $derived(zoneById.get(zoneId));
  const zoneCollectibles = $derived(collectiblesForZone(zoneId));
  const zoneExpeditions = $derived(game.expeditions.filter((e) => e.zoneId === zoneId));

  let showBoosterModal = $state(!!game.pendingReveal);
  // Brève pulsation visuelle sur le bouton d'accélération, pour que chaque clic
  // donne un retour immédiat (mécanique de clicker).
  let pulseExpeditionId = $state<string | null>(null);

  function boost(expeditionId: string) {
    if (!game.boostExpedition(expeditionId)) return;
    pulseExpeditionId = expeditionId;
    setTimeout(() => {
      if (pulseExpeditionId === expeditionId) pulseExpeditionId = null;
    }, 160);
  }

  function formatRemaining(ms: number): string {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  function progressPct(expedition: (typeof game.expeditions)[number]): number {
    return Math.min(100, 100 - (game.expeditionRemainingMs(expedition) / expedition.durationMs) * 100);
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
  </section>

  {#each zoneExpeditions as expedition (expedition.id)}
    <section class="expedition-status" class:ready={game.isExpeditionReady(expedition)}>
      {#if game.isExpeditionReady(expedition)}
        <span class="status-icon"><Icon name="sparkle" size={26} /></span>
        <div class="status-body">
          <strong>La sacoche est prête !</strong>
          <button onclick={() => startReveal(expedition.id)}>Ouvrir la sacoche</button>
        </div>
      {:else}
        <span class="status-icon"><Icon name="binoculars" size={26} /></span>
        <div class="status-body">
          <strong>Expédition en cours…</strong>
          <p class="muted">
            Retour dans <span class="timer">{formatRemaining(game.expeditionRemainingMs(expedition))}</span>
          </p>
          <div class="progress-bar"><div class="progress-fill" style={`width:${progressPct(expedition)}%`}></div></div>
          <button
            class="boost-btn"
            class:pulse={pulseExpeditionId === expedition.id}
            onclick={() => boost(expedition.id)}
          >
            <Icon name="sparkle" size={15} /> Explorer plus vite (-{expeditionClickReductionMs(game.upgrades.guideLevel) / 1000}s)
          </button>
        </div>
      {/if}
    </section>
  {/each}

  <section class="launch-panel">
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
  </section>

  {#if showBoosterModal}
    <BoosterModal onClose={closeBooster} {zoneId} />
  {/if}
{/if}

<style>
  .timer {
    color: var(--terre-cuite-dark);
    font-variant-numeric: tabular-nums;
  }

  .expedition-status {
    display: flex;
    align-items: center;
    gap: 14px;
    background: var(--papier-blanc);
    border: 3px solid var(--bleu-dark);
    border-radius: var(--radius-lg);
    box-shadow: 5px 5px 0 var(--bleu-dark);
    padding: 16px 20px;
    margin-bottom: 18px;
  }
  .expedition-status.ready {
    border-color: var(--ambre-dark);
    box-shadow: 5px 5px 0 var(--ambre-dark);
  }

  .status-icon {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: var(--bleu-dark);
    color: white;
  }
  .expedition-status.ready .status-icon {
    background: var(--ambre-dark);
  }

  .status-body {
    flex: 1 1 auto;
    min-width: 0;
  }
  .status-body strong {
    display: block;
    font-family: var(--police-titre);
    font-size: 1.05rem;
    margin-bottom: 2px;
  }
  .status-body .muted {
    margin-bottom: 8px;
  }
  .status-body button {
    margin-top: 2px;
  }

  .progress-bar {
    width: 100%;
    max-width: 320px;
    height: 10px;
    border-radius: 999px;
    background: var(--papier-fonce);
    overflow: hidden;
    border: 1px solid rgba(var(--ombre-teinte), 0.2);
  }
  .progress-fill {
    height: 100%;
    background: var(--bleu);
    border-radius: 999px;
  }

  .boost-btn {
    margin-top: 10px;
    font-size: 0.8rem;
    padding: 6px 12px;
  }
  .boost-btn.pulse {
    animation: boost-pulse 0.16s ease;
  }
  @keyframes boost-pulse {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.1);
    }
  }

  .launch-panel {
    border: 3px dashed var(--terre-cuite);
    border-radius: var(--radius-lg);
    padding: 16px 20px;
    text-align: center;
    margin-bottom: 18px;
  }
</style>
