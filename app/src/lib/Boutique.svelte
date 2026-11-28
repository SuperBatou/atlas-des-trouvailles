<script lang="ts">
  import { game } from './gameState.svelte';
  import { sacocheUpgradeCost, jumellesUpgradeCost, assistantCost, AUTO_SELL_UNLOCK_COST } from './economy';
  import Icon from './Icon.svelte';

  const nextSacocheCost = $derived(sacocheUpgradeCost(game.upgrades.sacocheLevel));
  const nextJumellesCost = $derived(jumellesUpgradeCost(game.upgrades.jumellesLevel));
  const nextAssistantCost = $derived(assistantCost(game.upgrades.assistants));
  const jumellesBoostPct = $derived(game.upgrades.jumellesLevel * 50);
</script>

<section class="card">
  <h2><Icon name="basket" /> Boutique</h2>
  <p class="muted">Équipement de terrain — les coûts et effets sont provisoires, à calibrer.</p>
</section>

<div class="grid">
  <section class="card item">
    <span class="item-icon"><Icon name="backpack" size={24} /></span>
    <h3>Sacoche de terrain</h3>
    <p class="muted">Niveau {game.upgrades.sacocheLevel} — {game.capacity} trouvailles par expédition</p>
    <button disabled={game.money < nextSacocheCost} onclick={() => game.buySacocheUpgrade()}>
      <Icon name="coin" size={16} /> Améliorer — {nextSacocheCost}
    </button>
  </section>

  <section class="card item">
    <span class="item-icon"><Icon name="binoculars" size={24} /></span>
    <h3>Jumelles</h3>
    <p class="muted">
      Niveau {game.upgrades.jumellesLevel} · +{jumellesBoostPct}% de détection pour les plumes.
      N'affecte ni la présence ni la fréquence scientifique des espèces.
    </p>
    <button disabled={game.money < nextJumellesCost} onclick={() => game.buyJumelles()}>
      <Icon name="coin" size={16} /> Améliorer — {nextJumellesCost}
    </button>
  </section>

  <section class="card item">
    <span class="item-icon"><Icon name="compass" size={24} /></span>
    <h3>Assistant de terrain</h3>
    <p class="muted">
      {game.upgrades.assistants} embauché{game.upgrades.assistants > 1 ? 's' : ''} ·
      {game.maxConcurrentExpeditions} expédition{game.maxConcurrentExpeditions > 1 ? 's' : ''} simultanée{game.maxConcurrentExpeditions > 1 ? 's' : ''}
    </p>
    <button disabled={game.money < nextAssistantCost} onclick={() => game.buyAssistant()}>
      <Icon name="coin" size={16} /> Embaucher — {nextAssistantCost}
    </button>
  </section>

  <section class="card item">
    <span class="item-icon"><Icon name="sparkle" size={24} /></span>
    <h3>Auto-vente des doublons</h3>
    {#if game.upgrades.autoSellUnlocked}
      <p class="muted">Débloquée : chaque nouveau doublon est vendu automatiquement.</p>
      <label class="toggle">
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
        <Icon name="coin" size={16} /> Débloquer — {AUTO_SELL_UNLOCK_COST}
      </button>
    {/if}
  </section>
</div>

<p class="muted coming-soon">D'autres équipements (loupe, guides, transport…) arriveront plus tard.</p>

<style>
  .item {
    text-align: center;
  }
  .item-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--papier-carte);
    color: var(--vert-foret);
    margin-bottom: 8px;
  }
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    cursor: pointer;
  }
  .toggle input {
    width: 18px;
    height: 18px;
    accent-color: var(--vert-foret);
  }
  .coming-soon {
    text-align: center;
    font-family: var(--police-accent);
    font-size: 1.1rem;
  }
</style>
