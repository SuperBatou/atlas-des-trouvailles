<script lang="ts">
  import { game } from './gameState.svelte';
  import { zoneById, collectiblesForZone, weightsWithCategoryForZone, collectibleById } from './content';
  import { generateScene, pickWeightedSceneIds, maybeAddSpot, type SceneSpot } from './manualSearch';
  import { loupeSpotBonus, loupeDecoyReduction, pisteSpotBonus, pisteRespawnChance } from './economy';
  import Icon from './Icon.svelte';

  let { zoneId }: { zoneId: string } = $props();

  const CATEGORY_ICON = { feuille: 'leaf', plume: 'feather', insecte: 'bug' } as const;
  // Flaveur d'ambiance seulement (pas une donnée scientifique sur un microhabitat
  // précis) : data/real/habitats.json est encore vide, voir GAME_DESIGN.md §3.
  const ZONE_MICROHABITAT: Record<string, string> = {
    'zone-foret-orient': 'Sous-bois',
    'zone-montagne-de-reims': 'Clairière',
    'zone-vosges-du-nord': 'Vieille souche moussue',
    'zone-camargue': 'Roselière',
    'zone-baie-de-somme': 'Rive',
    'zone-briere': 'Mare',
    'zone-volcans-auvergne': 'Sentier',
    'zone-landes-de-gascogne': 'Pinède',
    'zone-broceliande': 'Litière',
    'zone-cevennes': 'Garrigue et châtaigneraie',
    'zone-calanques': 'Maquis rocheux',
    'zone-port-cros': 'Maquis littoral',
    'zone-parc-national-de-forets': 'Hêtraie-chênaie',
    'zone-vanoise': 'Combe alpine',
    'zone-ecrins': 'Éboulis subalpin',
    'zone-mercantour': 'Crête alpine',
    'zone-pyrenees': 'Estive pyrénéenne',
  };
  const SPOT_COUNT_BASE = 4;
  const DECOY_COUNT_BASE = 3;

  const zone = $derived(zoneById.get(zoneId));
  const microhabitat = $derived(ZONE_MICROHABITAT[zoneId] ?? 'Sous-bois');
  const loupeLevel = $derived(game.upgrades.loupeLevel);
  const pisteLevel = $derived(game.upgrades.pisteLevel);

  function buildScene(): SceneSpot[] {
    const weights = weightsWithCategoryForZone(zoneId);
    const spotCount = Math.min(
      SPOT_COUNT_BASE + loupeSpotBonus(game.upgrades.loupeLevel) + pisteSpotBonus(game.upgrades.pisteLevel),
      weights.length
    );
    const decoyCount = Math.max(1, DECOY_COUNT_BASE - loupeDecoyReduction(game.upgrades.loupeLevel));
    const ids = pickWeightedSceneIds(weights, spotCount);
    return generateScene(ids, decoyCount);
  }

  let scene = $state<SceneSpot[]>(buildScene());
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
    } else {
      const draw = game.collectManualFind(spot.collectibleId!);
      const nom = collectibleById.get(spot.collectibleId!)?.nomAffiche;
      message = draw.isNewDiscovery
        ? `Nouvelle découverte (à ranger) ! ${nom}`
        : `Doublon trouvé : ${nom}`;
    }

    // Carnet de pistes : chance qu'un nouveau point apparaisse dans la scène en
    // cours plutôt que de devoir en relancer une nouvelle.
    const chance = pisteRespawnChance(game.upgrades.pisteLevel);
    if (chance > 0) {
      const weights = weightsWithCategoryForZone(zoneId);
      const updated = maybeAddSpot(scene, weights, chance);
      if (updated !== scene) {
        scene = updated;
        message += ' Un nouvel indice est apparu non loin !';
      }
    }
  }

  function newScene() {
    scene = buildScene();
    foundIds = new Set();
    message = 'Nouvelle scène : observe attentivement.';
    lastKind = null;
  }
</script>

<section class="card">
  <h2><Icon name="search" /> Fouille à la main{zone ? ` — ${zone.nom}` : ''}</h2>
  <p class="muted">{microhabitat}</p>
  {#if loupeLevel > 0}
    <p class="muted">Loupe de recherche (niveau {loupeLevel}) : scène plus riche en indices, moins de leurres.</p>
  {/if}
  {#if pisteLevel > 0}
    <p class="muted">Carnet de pistes (niveau {pisteLevel}) : plus de points de départ, et une chance qu'un nouveau apparaisse à chaque clic.</p>
  {/if}
  <p class="message" class:is-decoy={lastKind === 'decoy'}>{message}</p>

  <div class="scene">
    <div class="clump clump-1" aria-hidden="true"></div>
    <div class="clump clump-2" aria-hidden="true"></div>
    <div class="clump clump-3" aria-hidden="true"></div>
    <div class="clump clump-4" aria-hidden="true"></div>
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

  <button class:secondary={!allCollectiblesFound} onclick={newScene}>
    <Icon name="sparkle" size={16} />
    {allCollectiblesFound ? 'Explorer une nouvelle scène' : 'Chercher ailleurs'}
  </button>
</section>

<style>
  .message {
    font-family: var(--police-accent);
    font-size: 1.2rem;
    color: var(--vert-foret);
    height: 2.8em;
    line-height: 1.4em;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
  .message.is-decoy {
    color: var(--texte-doux);
  }

  .scene {
    position: relative;
    height: 340px;
    margin: 12px 0;
    border-radius: var(--radius-md);
    border: 3px solid var(--texte);
    overflow: hidden;
    background:
      radial-gradient(circle, rgba(90, 65, 40, 0.1) 1.5px, transparent 1.6px) 0 0 / 16px 16px,
      #cdbf99;
  }

  .scene-vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 50px rgba(42, 36, 28, 0.25);
  }

  /* Touffes de végétation : formes pleines et bordées, comme les autres objets
     du jeu (bacs, badges), plutôt que des dégradés flous façon web. */
  .clump {
    position: absolute;
    border-radius: 50%;
    border: 3px solid var(--vert-foret-dark);
    box-shadow: 4px 5px 0 rgba(42, 36, 28, 0.25);
    pointer-events: none;
  }
  .clump-1 {
    width: 130px;
    height: 130px;
    left: -2%;
    top: 6%;
    background: var(--vert-tendre-dark);
  }
  .clump-2 {
    width: 100px;
    height: 100px;
    right: 2%;
    top: 36%;
    background: var(--vert-foret);
  }
  .clump-3 {
    width: 72px;
    height: 72px;
    left: 40%;
    bottom: -6%;
    background: var(--vert-tendre);
  }
  .clump-4 {
    width: 160px;
    height: 160px;
    right: 6%;
    bottom: -14%;
    background: var(--vert-tendre-dark);
  }

  .spot,
  .spot:hover,
  .spot:focus-visible,
  .spot:active {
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
  .spot:hover:not(.found),
  .spot:focus-visible:not(.found) {
    background: rgba(255, 255, 255, 0.55);
    transform: translate(-50%, -50%) scale(1.08);
  }

  .spot.found,
  .spot.found:hover,
  .spot.found:focus-visible,
  .spot.found:active {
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
