<script lang="ts">
  import {
    collectibleById,
    taxonById,
    occurrenceByTaxonAndZone,
    sourceById,
    pilotZone,
    rareteOf,
    RARETE_LABEL,
    RARETE_CSS_VAR,
  } from './content';
  import Icon from './Icon.svelte';

  type CardState = 'locked' | 'claimed' | 'placed';

  let {
    collectibleId,
    state: cardState,
    duplicates = 0,
    compact = false,
  }: {
    collectibleId: string;
    state: CardState;
    duplicates?: number;
    compact?: boolean;
  } = $props();

  const CATEGORY_ICON = { feuille: 'leaf', plume: 'feather', insecte: 'bug' } as const;

  const collectible = $derived(collectibleById.get(collectibleId));
  const taxon = $derived(collectible ? taxonById.get(collectible.taxonId) : undefined);
  const occurrence = $derived(
    taxon ? occurrenceByTaxonAndZone.get(`${taxon.id}:${pilotZone.id}`) : undefined
  );
  const source = $derived(occurrence ? sourceById.get(occurrence.sourceId) : undefined);
  const rarete = $derived(rareteOf(collectibleId));

  let flipped = $state(false);

  function toggleFlip() {
    if (cardState === 'placed') flipped = !flipped;
  }
</script>

<div class="card-wrap" class:compact>
  <button
    class="specimen-card"
    class:is-locked={cardState === 'locked'}
    class:is-claimed={cardState === 'claimed'}
    class:flipped
    style={cardState === 'placed' ? `--card-rarete: var(${RARETE_CSS_VAR[rarete]})` : ''}
    onclick={toggleFlip}
    aria-label={cardState === 'placed'
      ? `${collectible?.nomAffiche} — cliquer pour voir la fiche`
      : cardState === 'claimed'
        ? `${collectible?.nomAffiche} — à ranger`
        : 'Pas encore découvert'}
  >
    <div class="card-inner">
      <div class="card-face card-front">
        {#if cardState === 'locked'}
          <span class="medallion muted">
            {#if collectible}<Icon name={CATEGORY_ICON[collectible.categorie]} size={compact ? 18 : 26} />{/if}
          </span>
          <strong class="name">???</strong>
          <span class="hint muted-text">Pas encore découvert</span>
        {:else if collectible}
          {#if cardState === 'claimed'}<span class="ribbon">à ranger</span>{/if}
          <span class="medallion" class:claimed={cardState === 'claimed'}>
            <Icon name={CATEGORY_ICON[collectible.categorie]} size={compact ? 22 : 32} />
          </span>
          <strong class="name">{collectible.nomAffiche}</strong>
          {#if cardState === 'placed'}
            <span class="rarete-pill">{RARETE_LABEL[rarete]}</span>
            {#if duplicates > 0}<span class="dup-badge">×{duplicates + 1}</span>{/if}
            {#if !compact}<span class="flip-hint">↺ Voir la fiche</span>{/if}
          {:else}
            <span class="hint muted-text">À ranger (Collection)</span>
          {/if}
        {/if}
      </div>

      {#if cardState === 'placed' && taxon}
        <div class="card-face card-back">
          <h4>{taxon.nomFrancais}</h4>
          <p class="latin">{taxon.nomScientifique}</p>
          <p class="muted-text classification">{taxon.classification}</p>
          {#if occurrence?.indiceSignalement}
            <p class="muted-text small">
              {occurrence.indiceSignalement.nombreObservations} obs. ·
              {occurrence.indiceSignalement.nombreCommunes} communes ·
              {occurrence.indiceSignalement.premiereAnnee}–{occurrence.indiceSignalement.derniereAnnee}
            </p>
          {/if}
          {#if source}
            <a
              class="source-chip"
              href={source.url}
              target="_blank"
              rel="noreferrer"
              onclick={(e) => e.stopPropagation()}
            >
              {source.nom}
            </a>
          {/if}
          <span class="flip-hint">↺ Retour</span>
        </div>
      {/if}
    </div>
  </button>
</div>

<style>
  .card-wrap {
    perspective: 1000px;
    width: 180px;
  }
  .card-wrap.compact {
    width: 112px;
  }

  .specimen-card {
    all: unset;
    display: block;
    width: 100%;
    aspect-ratio: 5 / 7;
    cursor: default;
    box-shadow: none;
    background: transparent;
  }
  .specimen-card:not(.is-locked):not(.is-claimed) {
    cursor: pointer;
  }

  .card-inner {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.3, 1);
  }
  .specimen-card.flipped .card-inner {
    transform: rotateY(180deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .card-inner {
      transition: none;
    }
  }

  .card-face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    border-radius: var(--radius-md);
    border: 3px solid var(--card-rarete, var(--papier-fonce));
    background: var(--papier-blanc);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px;
    text-align: center;
    overflow: hidden;
  }
  .compact .card-face {
    gap: 3px;
    padding: 6px;
  }

  .is-locked .card-face,
  .is-claimed .card-face {
    border-color: var(--papier-fonce);
  }
  .is-locked .card-face {
    background: repeating-linear-gradient(
      45deg,
      var(--papier-carte) 0 10px,
      var(--papier-fonce) 10px 20px
    );
    opacity: 0.55;
  }
  .is-claimed .card-face {
    background: linear-gradient(175deg, #fdf6e6, var(--papier-blanc));
    border-color: var(--ambre);
  }

  .card-back {
    transform: rotateY(180deg);
    border-color: var(--bleu);
    justify-content: flex-start;
    gap: 4px;
    padding-top: 16px;
    padding-bottom: 24px;
  }
  .card-back h4 {
    margin: 0;
    font-family: var(--police-titre);
    font-size: 0.9rem;
    line-height: 1.2;
  }

  .medallion {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: var(--card-rarete, var(--vert-tendre));
    color: white;
    flex-shrink: 0;
  }
  .compact .medallion {
    width: 38px;
    height: 38px;
  }
  .medallion.muted {
    background: var(--texte-doux);
    color: var(--papier);
  }
  .medallion.claimed {
    background: var(--ambre);
    color: #3a2a0a;
  }

  .name {
    font-family: var(--police-titre);
    font-size: 0.95rem;
    line-height: 1.2;
  }
  .compact .name {
    font-size: 0.78rem;
  }

  .muted-text {
    color: var(--texte-doux);
    font-size: 0.78rem;
  }
  .hint {
    font-size: 0.72rem;
  }

  .ribbon {
    position: absolute;
    top: 10px;
    right: -28px;
    transform: rotate(40deg);
    background: var(--terre-cuite);
    color: white;
    font-size: 0.65rem;
    font-weight: 700;
    padding: 2px 32px;
  }

  .rarete-pill {
    font-size: 0.68rem;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 999px;
    background: var(--card-rarete);
    color: white;
    white-space: nowrap;
  }
  .compact .rarete-pill {
    font-size: 0.6rem;
    padding: 1px 7px;
  }
  .compact .name {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }

  .dup-badge {
    font-size: 0.68rem;
    font-weight: 700;
    color: var(--terre-cuite-dark);
  }

  .flip-hint {
    position: absolute;
    bottom: 6px;
    font-size: 0.65rem;
    color: var(--texte-doux);
  }

  .card-back p {
    margin: 0;
  }
  .latin {
    font-style: italic;
    font-size: 0.78rem;
    color: var(--texte-doux);
  }
  .classification {
    text-transform: uppercase;
    letter-spacing: 0.03em;
    font-size: 0.6rem;
  }
  .small {
    font-size: 0.64rem;
  }
  .source-chip {
    font-size: 0.64rem;
    background: var(--papier-carte);
    padding: 3px 8px;
    border-radius: 999px;
    text-decoration: none;
    color: var(--bleu-dark);
    max-width: 90%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
