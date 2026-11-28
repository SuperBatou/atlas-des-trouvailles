<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotZone, pilotCollectibles, collectibleById } from './content';
  import { generateScene, type SceneSpot } from './manualSearch';

  const DECOY_COUNT = 2;

  let scene = $state<SceneSpot[]>(
    generateScene(pilotCollectibles.map((c) => c.id), DECOY_COUNT)
  );
  let foundIds = $state(new Set<string>());
  let message = $state('Observe attentivement la scène pour repérer les indices.');

  const allCollectiblesFound = $derived(
    scene.filter((s) => s.kind === 'collectible').every((s) => foundIds.has(s.id))
  );

  function clickSpot(spot: SceneSpot) {
    if (foundIds.has(spot.id)) return;
    foundIds = new Set(foundIds).add(spot.id);

    if (spot.kind === 'decoy') {
      message = spot.message ?? 'Rien à ranger ici.';
      return;
    }

    const draw = game.collectManualFind(spot.collectibleId!);
    const nom = collectibleById.get(spot.collectibleId!)?.nomAffiche;
    message = draw.isNewDiscovery
      ? `Nouvelle découverte (à ranger) ! ${nom}`
      : `Doublon trouvé : ${nom}`;
  }

  function newScene() {
    scene = generateScene(pilotCollectibles.map((c) => c.id), DECOY_COUNT);
    foundIds = new Set();
    message = 'Nouvelle scène : observe attentivement.';
  }
</script>

<section class="card">
  <h2>Recherche manuelle — sous-bois, {pilotZone.nom}</h2>
  <p class="muted">{message}</p>

  <div class="scene">
    {#each scene as spot (spot.id)}
      <button
        class="spot"
        class:found={foundIds.has(spot.id)}
        style={`left:${spot.xPct}%; top:${spot.yPct}%`}
        onclick={() => clickSpot(spot)}
        aria-label={foundIds.has(spot.id) ? 'Indice déjà examiné' : 'Examiner cet endroit'}
      >
        {#if foundIds.has(spot.id)}
          {spot.kind === 'collectible' ? '🔎' : '·'}
        {:else}
          ?
        {/if}
      </button>
    {/each}
  </div>

  {#if allCollectiblesFound}
    <button onclick={newScene}>Explorer une nouvelle scène</button>
  {/if}
</section>

<style>
  .scene {
    position: relative;
    height: 320px;
    margin: 12px 0;
    border-radius: 12px;
    border: 1px solid var(--papier-fonce);
    overflow: hidden;
    background:
      radial-gradient(circle at 18% 28%, #5a7a52 0, #5a7a52 56px, transparent 57px),
      radial-gradient(circle at 72% 62%, #4a6b44 0, #4a6b44 86px, transparent 87px),
      radial-gradient(circle at 45% 80%, #6b8a4f 0, #6b8a4f 40px, transparent 41px),
      linear-gradient(180deg, #e7ddc0 0%, #cdbf99 100%);
  }

  .spot {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.35);
    border: 2px dashed rgba(255, 255, 255, 0.8);
    color: #2b2620;
    font-size: 15px;
    line-height: 1;
    padding: 0;
  }

  .spot.found {
    background: rgba(255, 255, 255, 0.9);
    border-style: solid;
  }
</style>
