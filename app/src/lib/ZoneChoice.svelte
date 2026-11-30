<script lang="ts">
  import { zoneById, collectiblesForZone } from './content';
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
  const collectibleCount = $derived(collectiblesForZone(zoneId).length);
  // Seules les espèces déjà découvertes (claimed, rangées ou non) apparaissent ici :
  // pas de spoil de ce qu'il reste à trouver.
  const discovered = $derived(collectiblesForZone(zoneId).filter((c) => game.claimed[c.id]));

  function cardStateFor(collectibleId: string): 'claimed' | 'placed' {
    return game.placements[collectibleId] ? 'placed' : 'claimed';
  }
</script>

{#if zone}
  <button class="ghost back-link" onclick={onBack}>
    <Icon name="arrow-left" size={16} /> Retour à la carte
  </button>

  <section class="card">
    <h2><Icon name="map" /> {zone.nom}</h2>
    <p class="muted">{zone.type} — {zone.region} · {collectibleCount} espèces attestées à découvrir ici</p>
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

    {#if discovered.length > 0}
      <h3 class="discovered-title">Déjà repéré ici ({discovered.length}/{collectibleCount})</h3>
      <div class="card-grid">
        {#each discovered as c (c.id)}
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
