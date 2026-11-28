<script lang="ts">
  import { game } from './gameState.svelte';
  import { sacocheUpgradeCost } from './economy';

  const nextCost = $derived(sacocheUpgradeCost(game.upgrades.sacocheLevel));
</script>

<section class="card">
  <h2>Sacoche de terrain</h2>
  <p class="muted">Niveau actuel : {game.upgrades.sacocheLevel} ({game.capacity} trouvailles par expédition)</p>
  <button disabled={game.money < nextCost} onclick={() => game.buySacocheUpgrade()}>
    Améliorer — <span class="money">{nextCost}</span>
  </button>
  {#if game.money < nextCost}
    <p class="muted">Il manque {nextCost - game.money} pour cette amélioration.</p>
  {/if}
</section>

<p class="muted">D'autres équipements (jumelles, guides, assistants…) arriveront en P2.</p>
