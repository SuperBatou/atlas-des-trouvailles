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
  import { effectiveSellPrice, rareteRank } from './economy';
  import { game } from './gameState.svelte';
  import Icon from './Icon.svelte';

  type CardState = 'locked' | 'claimed' | 'placed';
  type CardSize = 'sm' | 'md' | 'lg';

  let {
    collectibleId,
    state: cardState,
    duplicates = 0,
    size = 'md',
    zoneId,
    flippable = true,
  }: {
    collectibleId: string;
    state: CardState;
    duplicates?: number;
    size?: CardSize;
    // Zone d'où vient la carte (expédition en cours) : précise quelle fiche
    // d'occurrence afficher pour une espèce présente dans plusieurs zones.
    // Omis dans les vues globales (Collection, Encyclopédie).
    zoneId?: string;
    // false dans le booster : un clic y sert à révéler/avancer, jamais à retourner
    // la carte (évite aussi d'imbriquer un bouton dans le bouton du booster).
    flippable?: boolean;
  } = $props();

  const CATEGORY_ICON = { feuille: 'leaf', plume: 'feather', insecte: 'bug' } as const;
  const ART_ICON_SIZE: Record<CardSize, number> = { sm: 34, md: 52, lg: 76 };

  const collectible = $derived(collectibleById.get(collectibleId));
  const taxon = $derived(collectible ? taxonById.get(collectible.taxonId) : undefined);
  const occurrence = $derived(taxon ? occurrenceOf(taxon.id, zoneId) : undefined);
  const source = $derived(occurrence ? sourceById.get(occurrence.sourceId) : undefined);
  const rarete = $derived(rareteOf(collectibleId, zoneId));
  // Jamais affichée pour un état "locked" : pas encore découvert, pas d'indice visuel.
  const illustration = $derived(illustrationForCollectible(collectibleId));
  // Valeur de vente visible dès "claimed" : c'est justement sur le plan de travail,
  // avant rangement, que ce chiffre aide à décider ranger vs. vendre au comptoir.
  const prixVente = $derived(effectiveSellPrice(rarete, game.upgrades.expertiseLevel));
  // "claimed" recouvre deux cas très différents pour le joueur : le tout premier
  // exemplaire (à ranger, débloquera la fiche) ou un doublon d'une espèce déjà
  // rangée ailleurs (qui ne peut plus être rangé, seulement vendu). Le distinguer
  // ici évite de threader une prop sur chaque appelant (plan de travail, booster).
  const isDuplicate = $derived(cardState === 'claimed' && Boolean(game.placements[collectibleId]));
  // Effet visuel (lueur + reflet) sur les trois raretés les plus hautes, dès que
  // l'espèce est connue — jamais sur une carte "locked" (pas d'indice visuel avant
  // découverte).
  const isRareTier = $derived(cardState !== 'locked' && rareteRank(rarete) >= rareteRank('rare'));

  let flipped = $state(false);

  function toggleFlip() {
    if (flippable && cardState === 'placed') flipped = !flipped;
  }
</script>

<div class="card-wrap size-{size}">
  {#snippet cardFront()}
    <div class="card-face card-front">
      <div class="art-frame" class:art-locked={cardState === 'locked'}>
        {#if cardState === 'locked'}
          <Icon name="lock" size={ART_ICON_SIZE[size]} />
        {:else if illustration}
          <img src={illustration.imageUrl} alt="" draggable="false" />
        {:else if collectible}
          <Icon name={CATEGORY_ICON[collectible.categorie]} size={ART_ICON_SIZE[size]} />
        {/if}
        {#if cardState === 'claimed'}
          <span class="ribbon" class:ribbon-doublon={isDuplicate}>{isDuplicate ? 'doublon' : 'à ranger'}</span>
        {/if}
        {#if cardState === 'placed' && duplicates > 0}
          <span class="dup-count">×{duplicates + 1}</span>
        {/if}
      </div>
      <div class="name-plaque">
        {#if cardState === 'locked'}
          <strong class="name">???</strong>
        {:else if collectible}
          <strong class="name">{collectible.nomAffiche}</strong>
        {/if}
      </div>
      <div class="footer-row">
        {#if cardState === 'locked'}
          <span class="hint muted-text">Pas encore découvert</span>
        {:else if cardState === 'claimed'}
          <span class="rarete-pill">{RARETE_LABEL[rarete]}</span>
          <span class="prix-pill"><Icon name="coin" size={12} /> {prixVente}</span>
        {:else if cardState === 'placed'}
          <span class="rarete-pill">{RARETE_LABEL[rarete]}</span>
          <span class="prix-pill"><Icon name="coin" size={12} /> {prixVente}</span>
          {#if flippable}<span class="flip-hint">↺ fiche</span>{/if}
        {/if}
      </div>
      {#if cardState === 'claimed'}
        <span class="hint muted-text claimed-hint">
          {isDuplicate ? 'Doublon — à vendre au comptoir' : 'À ranger (Collection)'}
        </span>
      {/if}
    </div>
  {/snippet}

  {#if flippable}
    <button
      class="specimen-card"
      class:is-locked={cardState === 'locked'}
      class:is-claimed={cardState === 'claimed'}
      class:is-duplicate={isDuplicate}
      class:is-rare-tier={isRareTier}
      class:flipped
      style={cardState !== 'locked' ? `--card-rarete: var(${RARETE_CSS_VAR[rarete]})` : ''}
      onclick={toggleFlip}
      aria-label={cardState === 'placed'
        ? `${collectible?.nomAffiche} — cliquer pour voir la fiche`
        : cardState === 'claimed'
          ? `${collectible?.nomAffiche} — à ranger`
          : 'Pas encore découvert'}
    >
      <div class="card-inner">
        {@render cardFront()}

        {#if cardState === 'placed' && taxon}
          <div class="card-face card-back">
            {#if illustration}
              <img class="back-illustration" src={illustration.imageUrl} alt="" draggable="false" />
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
  {:else}
    <div
      class="specimen-card"
      class:is-locked={cardState === 'locked'}
      class:is-claimed={cardState === 'claimed'}
      class:is-duplicate={isDuplicate}
      class:is-rare-tier={isRareTier}
      style={cardState !== 'locked' ? `--card-rarete: var(${RARETE_CSS_VAR[rarete]})` : ''}
      aria-hidden="true"
    >
      <div class="card-inner">
        {@render cardFront()}
      </div>
    </div>
  {/if}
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

  /* Le bouton global de app.css applique un fond vert quasi noir et une ombre au
     survol/focus : sans ce réaffirmé explicite, ses coins carrés dépassent derrière
     les coins arrondis des faces de carte (c'est le "bord noir moche au survol"). */
  .specimen-card,
  .specimen-card:hover,
  .specimen-card:focus-visible,
  .specimen-card:active {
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
    border: 4px solid var(--card-rarete, var(--papier-fonce));
    background: var(--papier-blanc);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px;
    text-align: center;
    overflow: hidden;
  }
  .size-sm .card-face {
    gap: 2px;
    padding: 5px;
    border-width: 3px;
  }
  .size-lg .card-face {
    gap: 7px;
    padding: 12px;
  }

  .is-locked .card-face,
  .is-claimed .card-face {
    border-color: var(--papier-fonce);
  }
  .is-claimed .card-face {
    border-color: var(--ambre);
  }
  .is-duplicate .card-face {
    border-color: var(--bleu-dark);
  }

  /* Effet "carte rare" (rare/très rare/exceptionnel) : lueur pulsante + reflet
     qui balaye l'illustration, pour distinguer ces cartes au premier coup d'œil. */
  .is-rare-tier .card-face {
    animation: rare-glow-pulse 2.2s ease-in-out infinite;
  }
  @keyframes rare-glow-pulse {
    0%,
    100% {
      box-shadow: var(--shadow-md), 0 0 10px 1px var(--card-rarete);
    }
    50% {
      box-shadow: var(--shadow-md), 0 0 20px 5px var(--card-rarete);
    }
  }
  .is-rare-tier .art-frame::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(115deg, transparent 35%, rgba(255, 255, 255, 0.65) 50%, transparent 65%);
    transform: translateX(-120%);
    animation: rare-shine-sweep 3s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes rare-shine-sweep {
    0% {
      transform: translateX(-120%);
    }
    55%,
    100% {
      transform: translateX(120%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .is-rare-tier .card-face,
    .is-rare-tier .art-frame::after {
      animation: none;
    }
  }

  /* --- Face avant : cadre d'illustration + plaque de nom + pied de carte, comme
     une vraie carte à collectionner plutôt qu'un bloc d'interface. --- */
  .card-front {
    justify-content: flex-start;
    background: linear-gradient(175deg, var(--papier-blanc), var(--papier));
  }

  .art-frame {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-sm);
    border: 2px solid rgba(var(--ombre-teinte), 0.25);
    background:
      linear-gradient(175deg, rgba(255, 255, 255, 0.55), transparent 55%),
      repeating-linear-gradient(135deg, rgba(var(--ombre-teinte), 0.05) 0 8px, transparent 8px 16px),
      var(--papier-carte);
    color: var(--texte-doux);
    overflow: hidden;
  }
  .art-frame img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 2px;
  }
  .art-frame.art-locked {
    background:
      repeating-linear-gradient(45deg, var(--papier-carte) 0 10px, var(--papier-fonce) 10px 20px);
    color: var(--texte-doux);
    opacity: 0.7;
  }
  .is-claimed .art-frame {
    border-color: var(--ambre);
  }
  .is-duplicate .art-frame {
    border-color: var(--bleu-dark);
  }

  .dup-count {
    position: absolute;
    top: 6px;
    right: 6px;
    background: var(--terre-cuite);
    color: white;
    font-weight: 800;
    font-size: 0.72rem;
    padding: 2px 7px;
    border-radius: 999px;
    box-shadow: var(--shadow-sm);
  }
  .size-sm .dup-count {
    font-size: 0.58rem;
    padding: 1px 5px;
    top: 4px;
    right: 4px;
  }

  .name-plaque {
    flex: 0 0 auto;
    background: var(--card-rarete, var(--papier-fonce));
    color: white;
    border-radius: var(--radius-sm);
    padding: 5px 8px;
  }
  .is-locked .name-plaque,
  .is-claimed .name-plaque {
    background: var(--papier-fonce);
    color: var(--texte);
  }
  .is-claimed .name-plaque {
    background: var(--ambre);
    color: #3a2a0a;
  }
  .is-duplicate .name-plaque {
    background: var(--bleu-dark);
    color: white;
  }

  .footer-row {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 1.4em;
  }

  .card-back {
    transform: rotateY(180deg);
    border-color: var(--bleu);
    align-items: center;
    justify-content: flex-start;
    gap: 6px;
    padding-top: 20px;
    padding-bottom: 26px;
    overflow: hidden auto;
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
    font-size: 1rem;
    line-height: 1.2;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }
  .size-sm .name {
    font-size: 0.76rem;
  }
  .size-lg .name {
    font-size: 1.3rem;
  }

  .muted-text {
    color: var(--texte-doux);
    font-size: 0.9rem;
  }
  .size-sm .muted-text {
    font-size: 0.7rem;
  }
  .hint {
    font-size: 0.78rem;
  }
  .size-sm .hint {
    font-size: 0.62rem;
  }

  .ribbon {
    position: absolute;
    top: 10px;
    right: -30px;
    transform: rotate(40deg);
    background: var(--terre-cuite);
    color: white;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 3px 36px;
    box-shadow: var(--shadow-sm);
  }
  .size-sm .ribbon {
    top: 6px;
    right: -26px;
    font-size: 0.56rem;
    padding: 2px 28px;
  }
  .ribbon-doublon {
    background: var(--bleu-dark);
  }

  .rarete-pill {
    font-size: 0.74rem;
    font-weight: 700;
    padding: 3px 12px;
    border-radius: 999px;
    background: var(--card-rarete, var(--papier-fonce));
    color: white;
    white-space: nowrap;
  }
  .size-sm .rarete-pill {
    font-size: 0.56rem;
    padding: 1px 8px;
  }
  .size-lg .rarete-pill {
    font-size: 0.9rem;
    padding: 4px 16px;
  }

  /* Valeur de vente : toujours visible dès qu'on connaît l'espèce (claimed ou
     placed), pour décider de ranger ou vendre au comptoir en connaissance de cause. */
  .prix-pill {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 0.74rem;
    font-weight: 800;
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--ambre-dark);
    color: white;
    white-space: nowrap;
  }
  .size-sm .prix-pill {
    font-size: 0.56rem;
    padding: 1px 7px;
    gap: 2px;
  }
  .size-lg .prix-pill {
    font-size: 0.9rem;
    padding: 4px 14px;
  }

  .claimed-hint {
    display: block;
    margin-top: 2px;
  }

  .flip-hint {
    font-size: 0.7rem;
    color: var(--texte-doux);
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
