<script lang="ts">
  import { zoneById, collectiblesForZone, zones } from './content';
  import { zoneUnlockCost } from './economy';
  import { game } from './gameState.svelte';
  import Icon from './Icon.svelte';
  import SpecimenCard from './SpecimenCard.svelte';

  let {
    zoneId,
    onChooseExpedition,
    onChooseRecherche,
    onBack,
  }: {
    zoneId: string;
    onChooseExpedition: () => void;
    onChooseRecherche: () => void;
    onBack: () => void;
  } = $props();

  const zone = $derived(zoneById.get(zoneId));
  const zoneCollectibles = $derived(collectiblesForZone(zoneId));
  const collectibleCount = $derived(zoneCollectibles.length);
  const discoveredCount = $derived(zoneCollectibles.filter((c) => game.claimed[c.id]).length);
  const unlocked = $derived(game.isZoneUnlocked(zoneId));
  const unlockCost = $derived(zoneUnlockCost(zones.findIndex((z) => z.id === zoneId)));

  function cardStateFor(collectibleId: string): 'locked' | 'claimed' | 'placed' {
    if (game.placements[collectibleId]) return 'placed';
    if (game.claimed[collectibleId]) return 'claimed';
    return 'locked';
  }
</script>

{#if zone}
  <button class="ghost back-link" onclick={onBack}>
    <Icon name="arrow-left" size={16} /> Retour à la carte
  </button>

  <section class="card">
    <h2><Icon name="map" /> {zone.nom}</h2>
    <p class="muted">{zone.type} — {zone.region} · {collectibleCount} espèces attestées à découvrir ici</p>

    {#if !unlocked}
      <div class="locked-panel">
        <Icon name="lock" size={38} />
        <p class="locked-text">Cette région est verrouillée.</p>
        <button disabled={game.money < unlockCost} onclick={() => game.unlockZone(zoneId)}>
          <Icon name="coin" size={16} /> Débloquer — {unlockCost} pièces
        </button>
        <p class="muted">
          Gagne des pièces en expédition, en vente de trouvailles ou dans l'onglet Mini-jeux.
        </p>
      </div>
    {:else}
      <p class="intro">Comment veux-tu explorer ce lieu ?</p>

      <div class="choices">
        <button class="choice-tile tile-expedition" onclick={onChooseExpedition}>
          <span class="tile-icon"><Icon name="binoculars" size={34} /></span>
          <span class="tile-title">Envoyer une expédition</span>
          <span class="tile-desc">
            Une sortie automatique qui rapporte des trouvailles pendant que tu fais autre chose.
          </span>
        </button>
        <button class="choice-tile tile-recherche" onclick={onChooseRecherche}>
          <span class="tile-icon"><Icon name="search" size={34} /></span>
          <span class="tile-title">Fouiller à la main</span>
          <span class="tile-desc">
            Observe la scène toi-même et repère les indices, à ton rythme.
          </span>
        </button>
      </div>
    {/if}

    {#if unlocked && zoneCollectibles.length > 0}
      <h3 class="discovered-title">Trouvailles de cette zone ({discoveredCount}/{collectibleCount})</h3>
      <div class="card-grid">
        {#each zoneCollectibles as c (c.id)}
          <SpecimenCard
            collectibleId={c.id}
            state={cardStateFor(c.id)}
            duplicates={game.duplicates[c.id] ?? 0}
            size="sm"
            {zoneId}
          />
        {/each}
      </div>
    {/if}
  </section>
{/if}

<style>
  .back-link {
    margin-bottom: 10px;
  }

  .locked-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
    padding: 24px 0 10px;
    color: var(--terre-cuite-dark);
  }

  .locked-text {
    font-family: var(--police-accent);
    font-size: 1.3rem;
    color: var(--terre-cuite-dark);
    margin: 0;
  }

  .intro {
    font-family: var(--police-accent);
    font-size: 1.2rem;
    color: var(--terre-cuite-dark);
    margin-top: 10px;
  }

  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 6px;
  }

  .discovered-title {
    font-family: var(--police-titre);
    font-size: 1rem;
    margin: 22px 0 10px;
  }

  .card-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
  }

  .choice-tile,
  .choice-tile:hover,
  .choice-tile:focus-visible,
  .choice-tile:active {
    all: unset;
    flex: 1 1 220px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
    padding: 26px 18px;
    background: var(--papier-blanc);
    border-radius: var(--radius-lg);
    cursor: pointer;
    box-sizing: border-box;
  }

  .tile-expedition,
  .tile-expedition:hover,
  .tile-expedition:focus-visible,
  .tile-expedition:active {
    border: 3px solid var(--vert-foret);
    box-shadow: 6px 6px 0 var(--vert-foret-dark);
  }

  .tile-recherche,
  .tile-recherche:hover,
  .tile-recherche:focus-visible,
  .tile-recherche:active {
    border: 3px solid var(--terre-cuite);
    box-shadow: 6px 6px 0 var(--terre-cuite-dark);
  }

  .choice-tile:hover,
  .choice-tile:focus-visible {
    transform: translate(-3px, -3px);
  }
  .tile-expedition:hover,
  .tile-expedition:focus-visible {
    box-shadow: 9px 9px 0 var(--vert-foret-dark);
  }
  .tile-recherche:hover,
  .tile-recherche:focus-visible {
    box-shadow: 9px 9px 0 var(--terre-cuite-dark);
  }

  .choice-tile:active {
    transform: translate(1px, 1px);
  }
  .tile-expedition:active {
    box-shadow: 3px 3px 0 var(--vert-foret-dark);
  }
  .tile-recherche:active {
    box-shadow: 3px 3px 0 var(--terre-cuite-dark);
  }

  .tile-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 68px;
    height: 68px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .tile-expedition .tile-icon {
    background: var(--vert-foret);
    color: white;
  }
  .tile-recherche .tile-icon {
    background: var(--terre-cuite);
    color: white;
  }

  .tile-title {
    font-family: var(--police-titre);
    font-weight: 600;
    font-size: 1.1rem;
    color: var(--texte);
  }

  .tile-desc {
    color: var(--texte-doux);
    font-size: 0.88rem;
  }
</style>
