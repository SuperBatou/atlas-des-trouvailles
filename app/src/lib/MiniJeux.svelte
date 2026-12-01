<script lang="ts">
  import MemoireIndices from './MemoireIndices.svelte';
  import ChasseEclair from './ChasseEclair.svelte';
  import ExpeditionRisque from './ExpeditionRisque.svelte';
  import Reperage from './Reperage.svelte';
  import RythmeTerrain from './RythmeTerrain.svelte';
  import ExpeditionTactique from './ExpeditionTactique.svelte';
  import Icon from './Icon.svelte';
</script>

<section class="card">
  <h2><Icon name="dice" /> Mini-jeux</h2>
  <p class="muted">
    Des pauses ludiques qui rapportent des pièces — utile pour débloquer de nouvelles régions sur
    la carte ou financer la boutique.
  </p>
</section>

<div class="minigames-grid">
  <MemoireIndices />
  <ChasseEclair />
  <ExpeditionRisque />
  <Reperage />
  <RythmeTerrain />
  <ExpeditionTactique />
</div>

<style>
  .minigames-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }
  .minigames-grid > :global(.minigame) {
    flex: 1 1 320px;
  }
</style>
