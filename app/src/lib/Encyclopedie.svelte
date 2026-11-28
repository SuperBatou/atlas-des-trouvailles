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
</script>

<section class="card">
  <h2><Icon name="book" /> Encyclopédie</h2>
  <p class="muted">Fiches débloquées à mesure que tu ranges tes trouvailles. Clique une carte pour la retourner.</p>
</section>

<section class="card-grid">
  {#each pilotCollectibles as c (c.id)}
    <SpecimenCard collectibleId={c.id} state={cardStateFor(c.id)} duplicates={game.duplicates[c.id] ?? 0} />
  {/each}
</section>

<style>
  .card-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }
</style>
