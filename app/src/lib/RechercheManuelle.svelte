<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotZone, pilotCollectibles, collectibleById } from './content';
  import { generateScene, type SceneSpot } from './manualSearch';
  import Icon from './Icon.svelte';

  const CATEGORY_ICON = { feuille: 'leaf', plume: 'feather', insecte: 'bug' } as const;
  const DECOY_COUNT = 2;

  let scene = $state<SceneSpot[]>(
    generateScene(pilotCollectibles.map((c) => c.id), DECOY_COUNT)
  );
  let foundIds = $state(new Set<string>());
  let message = $state('Observe attentivement la scène pour repérer les indices.');
  let lastKind = $state<'collectible' | 'decoy' | null>(null);

  const allCollectiblesFound = $derived(
    scene.filter((s) => s.kind === 'collectible').every((s) => foundIds.has(s.id))
  );

  function clickSpot(spot: SceneSpot) {
    if (foundIds.has(spot.id)) return;
    foundIds = new Set(foundIds).add(spot.id);
    lastKind = spot.kind;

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
    lastKind = null;
  }
</script>

<section class="card">
  <h2><Icon name="search" /> Recherche manuelle</h2>
  <p class="muted">Sous-bois, {pilotZone.nom}</p>
  <p class="message" class:is-decoy={lastKind === 'decoy'}>{message}</p>

  <div class="scene">
    <div class="scene-vignette"></div>
    {#each scene as spot (spot.id)}
      {@const found = foundIds.has(spot.id)}
      {@const collectible = spot.collectibleId ? collectibleById.get(spot.collectibleId) : undefined}
      <button
        class="spot"
        class:found
        class:is-collectible={spot.kind === 'collectible'}
        style={`left:${spot.xPct}%; top:${spot.yPct}%`}
        onclick={() => clickSpot(spot)}
        aria-label={found ? 'Indice déjà examiné' : 'Examiner cet endroit'}
      >
        {#if found && collectible}
          <Icon name={CATEGORY_ICON[collectible.categorie]} size={18} />
        {:else if found}
          <span class="dot"></span>
        {:else}
          <Icon name="search" size={16} />
        {/if}
      </button>
    {/each}
  </div>

  {#if allCollectiblesFound}
    <button onclick={newScene}><Icon name="sparkle" size={16} /> Explorer une nouvelle scène</button>
  {/if}
</section>

<style>
  .message {
    font-family: var(--police-accent);
    font-size: 1.2rem;
    color: var(--vert-foret);
    min-height: 1.4em;
  }
  .message.is-decoy {
    color: var(--texte-doux);
  }

  .scene {
    position: relative;
    height: 340px;
    margin: 12px 0;
    border-radius: var(--radius-md);
    border: 1px solid var(--papier-fonce);
    overflow: hidden;
    background:
      radial-gradient(circle at 18% 26%, rgba(90, 122, 82, 0.55) 0, rgba(90, 122, 82, 0.55) 60px, transparent 62px),
      radial-gradient(circle at 74% 64%, rgba(74, 107, 68, 0.5) 0, rgba(74, 107, 68, 0.5) 92px, transparent 94px),
      radial-gradient(circle at 46% 84%, rgba(107, 138, 79, 0.5) 0, rgba(107, 138, 79, 0.5) 44px, transparent 46px),
      radial-gradient(circle at 88% 15%, rgba(217, 164, 65, 0.25) 0, transparent 35%),
      linear-gradient(180deg, #e9dfc2 0%, #cdbf99 100%);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
  }

  .scene-vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 50px rgba(42, 36, 28, 0.25);
  }

  .spot {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    border: 2px dashed rgba(255, 255, 255, 0.85);
    color: var(--texte);
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: none;
  }
  .spot:hover:not(.found) {
    background: rgba(255, 255, 255, 0.55);
    transform: translate(-50%, -50%) scale(1.08);
  }

  .spot.found {
    background: var(--papier-blanc);
    border-style: solid;
    border-color: var(--papier-fonce);
    color: var(--texte-doux);
  }
  .spot.found.is-collectible {
    border-color: var(--ambre);
    color: var(--vert-foret-dark);
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.6;
  }
</style>
