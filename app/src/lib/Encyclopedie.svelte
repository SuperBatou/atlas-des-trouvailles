<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotCollectibles } from './content';
  import Icon from './Icon.svelte';
  import SpecimenCard from './SpecimenCard.svelte';

  function cardStateFor(collectibleId: string): 'locked' | 'claimed' | 'placed' {
    if (game.placements[collectibleId]) return 'placed';
    if (game.claimed[collectibleId]) return 'claimed';
    return 'locked';
  }

  // Les cartes de la grille ne se retournent plus elles-mêmes (flippable={false}) :
  // le clic ouvre plutôt la même carte en grand dans une modale, où elle reste
  // retournable pour consulter la fiche.
  let openedId = $state<string | null>(null);
</script>

<section class="card">
  <h2><Icon name="book" /> Encyclopédie</h2>
  <p class="muted">Fiches débloquées à mesure que tu ranges tes trouvailles. Clique une carte pour l'agrandir.</p>
</section>

<section class="card-grid">
  {#each pilotCollectibles as c (c.id)}
    <button class="card-open-btn" onclick={() => (openedId = c.id)} aria-label="Agrandir la fiche">
      <SpecimenCard collectibleId={c.id} state={cardStateFor(c.id)} duplicates={game.duplicates[c.id] ?? 0} flippable={false} />
    </button>
  {/each}
</section>

{#if openedId}
  <div
    class="backdrop"
    role="presentation"
    onclick={(e) => {
      if (e.target === e.currentTarget) openedId = null;
    }}
  >
    <div class="modal-wrap">
      <SpecimenCard
        collectibleId={openedId}
        state={cardStateFor(openedId)}
        duplicates={game.duplicates[openedId] ?? 0}
        size="lg"
      />
      <button class="close-btn" onclick={() => (openedId = null)}>Fermer</button>
    </div>
  </div>
{/if}

<style>
  .card-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  .card-open-btn {
    all: unset;
    cursor: pointer;
    display: block;
  }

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

  .modal-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }

  .close-btn {
    padding: 8px 20px;
    border-radius: 999px;
    border: 2px solid var(--papier);
    background: var(--papier-blanc);
    color: var(--texte);
    font-weight: 700;
    cursor: pointer;
    box-shadow: var(--shadow-sm);
  }
</style>
