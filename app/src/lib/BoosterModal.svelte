<script lang="ts">
  import { fly, scale } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { game } from './gameState.svelte';
  import SpecimenCard from './SpecimenCard.svelte';
  import Icon from './Icon.svelte';
  import type { Draw } from './types';

  let { onClose, zoneId }: { onClose: () => void; zoneId: string } = $props();

  let revealedDraw = $state<Draw | null>(null);
  // Incrémenté à chaque avancée : force un nouveau cycle de retournement (la
  // carte suivante redémarre face cachée) via {#key}.
  let cardKey = $state(0);
  // Petit récap affiché sur l'écran final : remplit l'espace du "Sacoche vidée !"
  // avec un vrai résultat plutôt qu'une icône seule perdue dans le vide.
  let totalRevealed = $state(0);
  let newDiscoveries = $state(0);

  function cardStateFor(collectibleId: string): 'locked' | 'claimed' | 'placed' {
    if (game.placements[collectibleId]) return 'placed';
    if (game.claimed[collectibleId]) return 'claimed';
    return 'locked';
  }

  function handleCardClick() {
    if (revealedDraw) {
      revealedDraw = null; // la carte s'envole (out:fly), la suivante repart face cachée
      cardKey += 1;
    } else {
      const draw = game.revealNext();
      revealedDraw = draw; // déclenche le retournement (rotateY) de la même carte
      if (draw) {
        totalRevealed += 1;
        if (draw.isNewDiscovery) newDiscoveries += 1;
      }
    }
  }

  // "Passer l'ouverture" (amélioration boutique) : envoie d'un coup le reste des
  // trouvailles vers le plan de travail, sans les révéler une à une.
  function skipRemaining() {
    const draws = game.revealAll();
    for (const draw of draws) {
      totalRevealed += 1;
      if (draw.isNewDiscovery) newDiscoveries += 1;
    }
    revealedDraw = null;
  }

  const remainingBehind = $derived(Math.min(game.pendingReveal?.length ?? 0, 3));
  const allDone = $derived(!game.pendingReveal && !revealedDraw);
  const canSkip = $derived(game.upgrades.boosterSkipUnlocked && !allDone);
</script>

<div
  class="backdrop"
  role="presentation"
  onclick={(e) => {
    if (allDone && e.target === e.currentTarget) onClose();
  }}
>
  <div class="dialog" role="dialog" aria-modal="true" aria-label="Ouverture de la sacoche" tabindex="-1">
    <div class="header-row">
      <h2><Icon name="sparkle" /> Ouverture façon booster</h2>
      {#if canSkip}
        <button class="skip-btn" onclick={skipRemaining}>
          <Icon name="fast-forward" size={15} /> Passer
        </button>
      {/if}
    </div>
    <p class="muted">Du plus commun au plus rare — la dernière carte est la plus précieuse.</p>

    <div class="stack">
      {#each Array(remainingBehind) as _, i (i)}
        <div
          class="ghost-card"
          style={`transform: translate(${(i + 1) * 6}px, ${(i + 1) * -8}px) rotate(${(i + 1) * 3}deg); z-index: ${-i};`}
        ></div>
      {/each}

      {#if allDone}
        <div class="done" in:scale={{ duration: 350, start: 0.85, easing: quintOut }}>
          <span class="done-badge"><Icon name="sparkle" size={40} /></span>
          <p>Sacoche vidée !</p>
          {#if totalRevealed > 0}
            <p class="done-stats">
              {totalRevealed} trouvaille{totalRevealed > 1 ? 's' : ''}
              {#if newDiscoveries > 0}
                · <strong>{newDiscoveries}</strong> nouvelle{newDiscoveries > 1 ? 's' : ''} espèce{newDiscoveries > 1 ? 's' : ''} !
              {:else}
                · déjà toutes connues
              {/if}
            </p>
          {/if}
        </div>
      {:else}
        {#key cardKey}
          <button
            class="flip-card"
            class:flipped={!!revealedDraw}
            onclick={handleCardClick}
            aria-label={revealedDraw ? 'Carte suivante' : 'Révéler la trouvaille suivante'}
            in:fly={{ y: 40, duration: 280, easing: quintOut }}
            out:fly={{ x: 260, duration: 240, easing: quintOut }}
          >
            <div class="flip-inner">
              <div class="flip-face flip-back-design">
                <span class="back-emblem"><Icon name="sparkle" size={34} /></span>
                <span class="back-label">Touche pour révéler</span>
              </div>
              {#if revealedDraw}
                <div class="flip-face flip-front">
                  <SpecimenCard
                    collectibleId={revealedDraw.collectibleId}
                    state={cardStateFor(revealedDraw.collectibleId)}
                    size="lg"
                    {zoneId}
                    flippable={false}
                  />
                </div>
              {/if}
            </div>
          </button>
        {/key}
      {/if}
    </div>

    <!-- Hauteur fixe quoi qu'il arrive : la fenêtre ne doit jamais sauter d'une
         taille à l'autre entre les états mystère / révélée / terminée. -->
    <div class="action-slot">
      {#if revealedDraw}
        <p class="hint">Touche la carte pour continuer</p>
      {:else if allDone}
        <button class="secondary" onclick={onClose}>Fermer</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(26, 22, 16, 0.65);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    z-index: 1000;
  }

  .dialog {
    background: var(--papier);
    border-radius: var(--radius-lg);
    padding: 28px 24px;
    max-width: 440px;
    width: 100%;
    text-align: center;
    box-shadow: var(--shadow-lg);
  }

  .stack {
    position: relative;
    height: 440px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 20px 0;
    perspective: 1600px;
  }

  .ghost-card {
    position: absolute;
    width: 300px;
    aspect-ratio: 5 / 7;
    border-radius: var(--radius-md);
    background: repeating-linear-gradient(
      45deg,
      var(--papier-carte) 0 10px,
      var(--papier-fonce) 10px 20px
    );
    border: 3px solid var(--papier-fonce);
    opacity: 0.6;
  }

  /* --- Carte qui se retourne : même carte, face cachée -> face révélée, plutôt
     qu'un échange entre deux éléments visuellement différents. --- */
  .flip-card,
  .flip-card:hover,
  .flip-card:focus-visible,
  .flip-card:active {
    all: unset;
    /* Positionnement absolu + centré (plutôt qu'un flex item ordinaire) : pendant le
       court chevauchement entre la carte sortante (out:fly) et l'entrante (in:fly),
       les deux coexistent dans le DOM — en flex item, cela décalait l'entrante hors
       du centre jusqu'à la fin de la transition, d'où l'arrivée "par le bas" bizarre. */
    position: absolute;
    inset: 0;
    margin: auto;
    z-index: 10;
    display: block;
    width: 300px;
    aspect-ratio: 5 / 7;
    cursor: pointer;
  }
  .flip-card:hover,
  .flip-card:focus-visible {
    transform: scale(1.02);
  }
  /* Pas de transition CSS sur .flip-card : elle entrerait en conflit avec le
     transform animé image par image par les transitions Svelte (in:fly/out:fly)
     posées sur ce même élément, provoquant un rendu saccadé/retardé. */

  .flip-inner {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .flip-card.flipped .flip-inner {
    transform: rotateY(180deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .flip-inner,
    .flip-card {
      transition: none;
    }
  }

  .flip-face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    border-radius: var(--radius-md);
  }

  .flip-back-design {
    background:
      repeating-linear-gradient(45deg, rgba(217, 164, 65, 0.1) 0 6px, transparent 6px 12px),
      var(--vert-foret);
    border: 4px solid var(--ambre);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    box-shadow: var(--shadow-lg);
  }
  .back-emblem {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 84px;
    height: 84px;
    border-radius: 50%;
    background: var(--ambre);
    color: var(--vert-foret-dark);
    box-shadow: 3px 3px 0 var(--ambre-dark);
  }
  .back-label {
    color: var(--ambre);
    font-weight: 800;
    font-size: 1rem;
    letter-spacing: 0.02em;
  }

  .flip-front {
    transform: rotateY(180deg);
  }

  .done {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    color: var(--vert-foret);
    background: var(--papier-blanc);
    border: 3px solid var(--vert-foret);
    border-radius: var(--radius-lg);
    box-shadow: 6px 6px 0 var(--vert-foret-dark);
    padding: 32px 28px;
  }
  .done-badge {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 76px;
    height: 76px;
    border-radius: 50%;
    background: var(--vert-foret);
    color: white;
    box-shadow: 3px 3px 0 var(--vert-foret-dark);
  }
  .done p {
    font-family: var(--police-titre);
    font-size: 1.3rem;
    margin: 0;
  }
  .done-stats {
    font-family: var(--police-corps);
    font-size: 0.95rem;
    color: var(--texte-doux);
  }

  .header-row {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 10px;
  }
  .header-row h2 {
    grid-column: 2;
    margin: 0;
    font-size: 1.15rem;
  }
  .skip-btn {
    grid-column: 3;
    justify-self: end;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 0.8rem;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 999px;
    border: 2px solid var(--vert-tendre-dark);
    background: var(--papier-blanc);
    color: var(--vert-tendre-dark);
    box-shadow: 2px 2px 0 var(--vert-tendre-dark);
    cursor: pointer;
    white-space: nowrap;
  }

  .action-slot {
    min-height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .hint {
    margin: 0;
    color: var(--texte-doux);
    font-family: var(--police-accent);
    font-size: 1.15rem;
  }

  @media (max-width: 480px) {
    .dialog {
      padding: 20px 14px;
    }
    .stack {
      height: 380px;
    }
    .ghost-card,
    .flip-card {
      width: 240px;
    }
  }
</style>
