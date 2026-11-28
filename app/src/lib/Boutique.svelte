<script lang="ts">
  import { game } from './gameState.svelte';
  import { sacocheUpgradeCost, jumellesUpgradeCost, assistantCost, AUTO_SELL_UNLOCK_COST } from './economy';

  const nextSacocheCost = $derived(sacocheUpgradeCost(game.upgrades.sacocheLevel));
  const nextJumellesCost = $derived(jumellesUpgradeCost(game.upgrades.jumellesLevel));
  const nextAssistantCost = $derived(assistantCost(game.upgrades.assistants));
  const jumellesBoostPct = $derived(game.upgrades.jumellesLevel * 50);
</script>

<section class="card">
  <h2>Sacoche de terrain</h2>
  <p class="muted">Niveau actuel : {game.upgrades.sacocheLevel} ({game.capacity} trouvailles par expédition)</p>
  <button disabled={game.money < nextSacocheCost} onclick={() => game.buySacocheUpgrade()}>
    Améliorer — <span class="money">{nextSacocheCost}</span>
  </button>
</section>

<section class="card">
  <h2>Jumelles</h2>
  <p class="muted">
    Niveau actuel : {game.upgrades.jumellesLevel} (+{jumellesBoostPct}% de détection pour les
    plumes). N'affecte ni la présence ni la fréquence scientifique des espèces.
  </p>
  <button disabled={game.money < nextJumellesCost} onclick={() => game.buyJumelles()}>
    Améliorer — <span class="money">{nextJumellesCost}</span>
  </button>
</section>

<section class="card">
  <h2>Assistant de terrain</h2>
  <p class="muted">
    Assistants embauchés : {game.upgrades.assistants} ({game.maxConcurrentExpeditions} expédition{game.maxConcurrentExpeditions > 1 ? 's' : ''} simultanée{game.maxConcurrentExpeditions > 1 ? 's' : ''})
  </p>
  <button disabled={game.money < nextAssistantCost} onclick={() => game.buyAssistant()}>
    Embaucher — <span class="money">{nextAssistantCost}</span>
  </button>
</section>

<section class="card">
  <h2>Auto-vente des doublons</h2>
  {#if game.upgrades.autoSellUnlocked}
    <p class="muted">Débloquée : chaque nouveau doublon est vendu automatiquement.</p>
    <label>
      <input
        type="checkbox"
        checked={game.upgrades.autoSellEnabled}
        onchange={(e) => game.setAutoSellEnabled(e.currentTarget.checked)}
      />
      Activer l'auto-vente
    </label>
  {:else}
    <p class="muted">Vend automatiquement chaque doublon dès sa découverte, au même prix qu'une vente manuelle.</p>
    <button disabled={game.money < AUTO_SELL_UNLOCK_COST} onclick={() => game.buyAutoSellUnlock()}>
      Débloquer — <span class="money">{AUTO_SELL_UNLOCK_COST}</span>
    </button>
  {/if}
</section>

<p class="muted">D'autres équipements (loupe, guides, transport…) arriveront plus tard.</p>
