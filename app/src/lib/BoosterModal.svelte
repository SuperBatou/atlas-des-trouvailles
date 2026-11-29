<script lang="ts">
  import { game } from './gameState.svelte';
  import SpecimenCard from './SpecimenCard.svelte';
  import Icon from './Icon.svelte';
  import type { Draw } from './types';

  let { onClose, zoneId }: { onClose: () => void; zoneId: string } = $props();

  let revealedDraw = $state<Draw | null>(null);
  let exiting = $state(false);

  function cardStateFor(collectibleId: string): 'locked' | 'claimed' | 'placed' {
    if (game.placements[collectibleId]) return 'placed';
    if (game.claimed[collectibleId]) return 'claimed';
    return 'locked';
  }

  function revealCurrent() {
    if (revealedDraw || exiting) return;
    revealedDraw = game.revealNext();
  }

  function nextCard() {
    if (!revealedDraw || exiting) return;
    exiting = true;
    setTimeout(() => {
      exiting = false;
      revealedDraw = null;
    }, 320);
  }

  function handleCardClick() {
    if (revealedDraw) nextCard();
    else revealCurrent();
  }

  const remainingBehind = $derived(Math.min(game.pendingReveal?.length ?? 0, 3));
  const allDone = $derived(!game.pendingReveal && !revealedDraw && !exiting);
</script>

<div
  class="backdrop"
  role="presentation"
  onclick={(e) => {
    if (allDone && e.target === e.currentTarget) onClose();
  }}
>
  <div class="dialog" role="dialog" aria-modal="true" aria-label="Ouverture de la sacoche" tabindex="-1">
    <h2><Icon name="sparkle" /> Ouverture façon booster</h2>
    <p class="muted">Du plus commun au plus rare — la dernière carte est la plus précieuse.</p>

    <div class="stack">
      {#each Array(remainingBehind) as _, i (i)}
        <div
          class="ghost-card"
          style={`transform: translate(${(i + 1) * 6}px, ${(i + 1) * -8}px) rotate(${(i + 1) * 3}deg); z-index: ${-i};`}
        ></div>
      {/each}

      {#if allDone}
        <div class="done anim-pop">
          <Icon name="sparkle" size={40} />
          <p>Sacoche vidée !</p>
        </div>
      {:else if revealedDraw}
        <button class="top-card anim-sparkle" onclick={handleCardClick} aria-label="Carte suivante">
          <SpecimenCard
            collectibleId={revealedDraw.collectibleId}
            state={cardStateFor(revealedDraw.collectibleId)}
            size="lg"
            {zoneId}
          />
        </button>
      {:else}
        <button
          class="top-card mystery"
          class:exiting
          onclick={handleCardClick}
          aria-label="Révéler la trouvaille suivante"
        >
          <Icon name="sparkle" size={34} />
          <span>Révéler</span>
        </button>
      {/if}
    </div>

    {#if revealedDraw}
      <button onclick={nextCard}>
        {game.pendingReveal && game.pendingReveal.length > 0 ? 'Carte suivante →' : 'Terminer'}
      </button>
    {:else if allDone}
      <button class="secondary" onclick={onClose}>Fermer</button>
    {/if}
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

  .top-card {
    all: unset;
    position: relative;
    z-index: 10;
    cursor: pointer;
    transition: transform 0.3s ease, opacity 0.3s ease;
  }
  .top-card.exiting {
    transform: translateX(120%) rotate(12deg);
    opacity: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .top-card {
      transition: none;
    }
  }

  .top-card.mystery {
    width: 300px;
    aspect-ratio: 5 / 7;
    border-radius: var(--radius-md);
    border: 3px dashed var(--ambre);
    background: repeating-linear-gradient(45deg, var(--papier-carte) 0 10px, var(--papier) 10px 20px);
    color: var(--ambre-dark);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    font-weight: 700;
    font-size: 1.1rem;
    box-shadow: var(--shadow-md);
  }
  .top-card.mystery:hover {
    background: var(--papier-carte);
  }

  .done {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    color: var(--vert-foret);
  }
  .done p {
    font-family: var(--police-titre);
    font-size: 1.3rem;
    margin: 0;
  }

  @media (max-width: 480px) {
    .dialog {
      padding: 20px 14px;
    }
    .stack {
      height: 380px;
    }
    .ghost-card,
    .top-card.mystery {
      width: 240px;
    }
  }
</style>
