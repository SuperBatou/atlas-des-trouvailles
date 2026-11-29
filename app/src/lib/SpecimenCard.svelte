<script lang="ts">
  import {
    collectibleById,
    taxonById,
    occurrenceOf,
    sourceById,
    rareteOf,
    RARETE_LABEL,
    RARETE_CSS_VAR,
  } from './content';
  import { illustrationForCollectible } from './illustrations';
  import Icon from './Icon.svelte';

  type CardState = 'locked' | 'claimed' | 'placed';
  type CardSize = 'sm' | 'md' | 'lg';

  let {
    collectibleId,
    state: cardState,
    duplicates = 0,
    size = 'md',
    zoneId,
  }: {
    collectibleId: string;
    state: CardState;
    duplicates?: number;
    size?: CardSize;
    // Zone d'où vient la carte (expédition en cours) : précise quelle fiche
    // d'occurrence afficher pour une espèce présente dans plusieurs zones.
    // Omis dans les vues globales (Collection, Encyclopédie).
    zoneId?: string;
  } = $props();

  const CATEGORY_ICON = { feuille: 'leaf', plume: 'feather', insecte: 'bug' } as const;
  const MEDALLION_ICON_SIZE: Record<CardSize, number> = { sm: 20, md: 30, lg: 46 };

  const collectible = $derived(collectibleById.get(collectibleId));
  const taxon = $derived(collectible ? taxonById.get(collectible.taxonId) : undefined);
  const occurrence = $derived(taxon ? occurrenceOf(taxon.id, zoneId) : undefined);
  const source = $derived(occurrence ? sourceById.get(occurrence.sourceId) : undefined);
  const rarete = $derived(rareteOf(collectibleId, zoneId));
  // Jamais affichée pour un état "locked" : pas encore découvert, pas d'indice visuel.
  const illustration = $derived(illustrationForCollectible(collectibleId));

  let flipped = $state(false);

  function toggleFlip() {
    if (cardState === 'placed') flipped = !flipped;
  }
</script>

<div class="card-wrap size-{size}">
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
            {#if collectible}<Icon name={CATEGORY_ICON[collectible.categorie]} size={MEDALLION_ICON_SIZE[size]} />{/if}
          </span>
          <strong class="name">???</strong>
          <span class="hint muted-text">Pas encore découvert</span>
        {:else if collectible}
          {#if cardState === 'claimed'}<span class="ribbon">à ranger</span>{/if}
          {#if illustration}
            <span class="medallion illustrated" class:claimed={cardState === 'claimed'}>
              <img src={illustration.imageUrl} alt="" />
            </span>
          {:else}
            <span class="medallion" class:claimed={cardState === 'claimed'}>
              <Icon name={CATEGORY_ICON[collectible.categorie]} size={MEDALLION_ICON_SIZE[size]} />
            </span>
          {/if}
          <strong class="name">{collectible.nomAffiche}</strong>
          {#if cardState === 'placed'}
            <span class="rarete-pill">{RARETE_LABEL[rarete]}</span>
            {#if duplicates > 0}<span class="dup-badge">Doublons en réserve : {duplicates}</span>{/if}
            <span class="flip-hint">↺ Voir la fiche</span>
          {:else}
            <span class="hint muted-text">À ranger (Collection)</span>
          {/if}
        {/if}
      </div>

      {#if cardState === 'placed' && taxon}
        <div class="card-face card-back">
          {#if illustration}
            <img class="back-illustration" src={illustration.imageUrl} alt="" />
          {/if}
          <h4>{taxon.nomFrancais}</h4>
          <p class="latin">{taxon.nomScientifique}</p>
          <p class="muted-text classification">{taxon.classification}</p>
          {#if occurrence?.indiceSignalement}
            <p class="muted-text small">
              {occurrence.indiceSignalement.nombreObservations} observations
              {#if occurrence.indiceSignalement.nombreCommunes !== undefined}
                · {occurrence.indiceSignalement.nombreCommunes} communes
              {/if}
              · {occurrence.indiceSignalement.premiereAnnee}–{occurrence.indiceSignalement.derniereAnnee}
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
          {#if illustration}
            <a
              class="source-chip illustration-credit"
              href={illustration.credit.sourceUrl}
              target="_blank"
              rel="noreferrer"
              onclick={(e) => e.stopPropagation()}
            >
              Source et illustration : {illustration.credit.artiste ?? 'illustrateur non identifié'} ({illustration.credit.licence})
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
    perspective: 1200px;
  }
  .card-wrap.size-sm {
    width: 128px;
  }
  .card-wrap.size-md {
    width: 210px;
  }
  .card-wrap.size-lg {
    width: 300px;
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
    gap: 8px;
    padding: 14px;
    text-align: center;
    overflow: hidden auto;
  }
  .size-sm .card-face {
    gap: 4px;
    padding: 8px;
  }
  .size-lg .card-face {
    gap: 12px;
    padding: 22px;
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
    gap: 6px;
    padding-top: 20px;
    padding-bottom: 26px;
  }
  .card-back h4 {
    margin: 0;
    font-family: var(--police-titre);
    font-size: 1.1rem;
    line-height: 1.2;
  }
  .size-sm .card-back h4 {
    font-size: 0.85rem;
  }
  .size-lg .card-back h4 {
    font-size: 1.3rem;
  }

  .medallion {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--card-rarete, var(--vert-tendre));
    color: white;
    flex-shrink: 0;
  }
  .size-sm .medallion {
    width: 42px;
    height: 42px;
  }
  .size-lg .medallion {
    width: 88px;
    height: 88px;
  }
  .medallion.muted {
    background: var(--texte-doux);
    color: var(--papier);
  }
  .medallion.claimed {
    background: var(--ambre);
    color: #3a2a0a;
  }
  .medallion.illustrated {
    background: var(--papier-blanc);
    padding: 4px;
  }
  .medallion.illustrated img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .back-illustration {
    max-width: 100%;
    max-height: 90px;
    object-fit: contain;
    border-radius: var(--radius-sm, 6px);
  }
  .size-lg .back-illustration {
    max-height: 150px;
  }
  .size-sm .back-illustration {
    max-height: 56px;
  }

  .name {
    font-family: var(--police-titre);
    font-size: 1.1rem;
    line-height: 1.25;
  }
  .size-sm .name {
    font-size: 0.82rem;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }
  .size-lg .name {
    font-size: 1.4rem;
  }

  .muted-text {
    color: var(--texte-doux);
    font-size: 0.9rem;
  }
  .size-sm .muted-text {
    font-size: 0.7rem;
  }
  .hint {
    font-size: 0.82rem;
  }
  .size-sm .hint {
    font-size: 0.66rem;
  }

  .ribbon {
    position: absolute;
    top: 14px;
    right: -32px;
    transform: rotate(40deg);
    background: var(--terre-cuite);
    color: white;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 3px 38px;
  }
  .size-sm .ribbon {
    top: 8px;
    right: -26px;
    font-size: 0.6rem;
    padding: 2px 30px;
  }

  .rarete-pill {
    font-size: 0.78rem;
    font-weight: 700;
    padding: 3px 12px;
    border-radius: 999px;
    background: var(--card-rarete);
    color: white;
    white-space: nowrap;
  }
  .size-sm .rarete-pill {
    font-size: 0.6rem;
    padding: 1px 8px;
  }
  .size-lg .rarete-pill {
    font-size: 0.95rem;
    padding: 4px 16px;
  }

  .dup-badge {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--terre-cuite-dark);
    text-align: center;
  }
  .size-sm .dup-badge {
    font-size: 0.64rem;
  }

  .flip-hint {
    font-size: 0.78rem;
    color: var(--texte-doux);
    margin-top: auto;
    padding-top: 6px;
  }
  .size-sm .flip-hint {
    display: none;
  }

  .card-back p {
    margin: 0;
  }
  .latin {
    font-style: italic;
    font-size: 0.95rem;
    color: var(--texte-doux);
  }
  .size-sm .latin {
    font-size: 0.7rem;
  }
  .size-lg .latin {
    font-size: 1.1rem;
  }
  .classification {
    text-transform: uppercase;
    letter-spacing: 0.03em;
    font-size: 0.72rem;
  }
  .size-sm .classification {
    font-size: 0.56rem;
  }
  .small {
    font-size: 0.78rem;
  }
  .size-sm .small {
    font-size: 0.6rem;
  }
  .source-chip {
    font-size: 0.78rem;
    background: var(--papier-carte);
    padding: 4px 10px;
    border-radius: 999px;
    text-decoration: none;
    color: var(--bleu-dark);
    max-width: 92%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .size-sm .source-chip {
    font-size: 0.58rem;
    padding: 2px 7px;
  }
</style>
