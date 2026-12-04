<script lang="ts">
  import { game } from './gameState.svelte';
  import {
    sacocheUpgradeCost,
    jumellesUpgradeCost,
    jumellesMaxMultiplier,
    loupeUpgradeCost,
    LOUPE_MAX_LEVEL,
    loupeSpotBonus,
    loupeDecoyReduction,
    assistantCost,
    guideUpgradeCost,
    expeditionDurationMs,
    EXPEDITION_DURATION_MS,
    expeditionClickReductionMs,
    autoExpeditionUpgradeCost,
    autoExpeditionIntervalMs,
    autoOpenUpgradeCost,
    autoOpenIntervalMs,
    autoSellUpgradeCost,
    AUTO_SELL_MAX_LEVEL,
    RARETE_ORDER_LIST,
    BOOSTER_SKIP_COST,
    pisteUpgradeCost,
    PISTE_MAX_LEVEL,
    pisteSpotBonus,
    pisteRespawnChance,
    expertiseUpgradeCost,
    expertiseSellMultiplier,
  } from './economy';
  import { RARETE_LABEL } from './content';
  import Icon from './Icon.svelte';

  const nextSacocheCost = $derived(sacocheUpgradeCost(game.upgrades.sacocheLevel));
  const nextJumellesCost = $derived(jumellesUpgradeCost(game.upgrades.jumellesLevel));
  const nextLoupeCost = $derived(loupeUpgradeCost(game.upgrades.loupeLevel));
  const loupeSpotBonusNow = $derived(loupeSpotBonus(game.upgrades.loupeLevel));
  const loupeDecoyReductionNow = $derived(loupeDecoyReduction(game.upgrades.loupeLevel));
  const nextAssistantCost = $derived(assistantCost(game.upgrades.assistants));
  const nextGuideCost = $derived(guideUpgradeCost(game.upgrades.guideLevel));
  const currentDurationS = $derived(Math.round(expeditionDurationMs(game.upgrades.guideLevel) / 1000));
  const baseDurationS = Math.round(EXPEDITION_DURATION_MS / 1000);
  const clickBoostS = $derived(Math.round(expeditionClickReductionMs(game.upgrades.guideLevel) / 1000));
  const jumellesMultiplier = $derived(jumellesMaxMultiplier(game.upgrades.jumellesLevel).toFixed(1));

  const nextAutoExpeditionCost = $derived(autoExpeditionUpgradeCost(game.upgrades.autoExpeditionLevel));
  const autoExpeditionIntervalS = $derived(
    Math.round(autoExpeditionIntervalMs(Math.max(1, game.upgrades.autoExpeditionLevel)) / 1000)
  );

  const nextAutoOpenCost = $derived(autoOpenUpgradeCost(game.upgrades.autoOpenLevel));
  const autoOpenIntervalS = $derived(
    Math.round(autoOpenIntervalMs(Math.max(1, game.upgrades.autoOpenLevel)) / 1000)
  );

  const nextAutoSellCost = $derived(autoSellUpgradeCost(game.upgrades.autoSellLevel));
  const autoSellCoveredLabel = $derived(
    RARETE_ORDER_LIST.slice(0, game.upgrades.autoSellLevel)
      .map((r) => RARETE_LABEL[r])
      .join(', ')
  );
  const autoSellNextLabel = $derived(RARETE_LABEL[RARETE_ORDER_LIST[game.upgrades.autoSellLevel]]);

  const nextPisteCost = $derived(pisteUpgradeCost(game.upgrades.pisteLevel));
  const pisteSpotBonusNow = $derived(pisteSpotBonus(game.upgrades.pisteLevel));
  const pisteRespawnChanceNow = $derived(Math.round(pisteRespawnChance(game.upgrades.pisteLevel) * 100));

  const nextExpertiseCost = $derived(expertiseUpgradeCost(game.upgrades.expertiseLevel));
  const expertiseMultiplierNow = $derived(expertiseSellMultiplier(game.upgrades.expertiseLevel).toFixed(2));
</script>

<section class="card">
  <h2><Icon name="basket" /> Boutique</h2>
  <p class="muted">Équipement de terrain — les coûts et effets sont provisoires, à calibrer.</p>
</section>

<h3 class="category-banner"><Icon name="map" size={18} /> Expédition</h3>
<div class="grid">
  <section class="card item item-sacoche">
    <span class="item-icon"><Icon name="backpack" size={24} /></span>
    <h3>Sacoche de terrain</h3>
    <p class="muted">Niveau {game.upgrades.sacocheLevel} — {game.capacity} trouvailles par expédition</p>
    <button disabled={game.money < nextSacocheCost} onclick={() => game.buySacocheUpgrade()}>
      <Icon name="coin" size={16} /> Améliorer — {nextSacocheCost}
    </button>
  </section>

  <section class="card item item-guide">
    <span class="item-icon"><Icon name="clock" size={24} /></span>
    <h3>Guide de terrain</h3>
    <p class="muted">Niveau {game.upgrades.guideLevel} · expéditions de {currentDurationS}s (base {baseDurationS}s).</p>
    <p class="muted highlight">Clic : +{clickBoostS}s par clic sur une expédition en cours.</p>
    <button disabled={game.money < nextGuideCost} onclick={() => game.buyGuideUpgrade()}>
      <Icon name="coin" size={16} /> Améliorer — {nextGuideCost}
    </button>
  </section>

  <section class="card item item-jumelles">
    <span class="item-icon"><Icon name="binoculars" size={24} /></span>
    <h3>Jumelles</h3>
    <p class="muted">
      Niveau {game.upgrades.jumellesLevel} · augmente les chances de tirer une espèce rare à
      l'ouverture : aucun effet sur le très commun, jusqu'à ×{jumellesMultiplier} sur l'exceptionnel.
    </p>
    <p class="muted dim">Équilibrage du tirage seulement, sans effet sur la présence ou la fréquence réelle.</p>
    <button disabled={game.money < nextJumellesCost} onclick={() => game.buyJumelles()}>
      <Icon name="coin" size={16} /> Améliorer — {nextJumellesCost}
    </button>
  </section>

  <section class="card item item-assistant">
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

  <section class="card item item-auto-expedition">
    <span class="item-icon"><Icon name="repeat" size={24} /></span>
    <h3>Auto-expédition</h3>
    {#if game.upgrades.autoExpeditionLevel > 0}
      <p class="muted">
        Niveau {game.upgrades.autoExpeditionLevel} · relance une expédition toutes les
        {autoExpeditionIntervalS}s dès qu'un emplacement est libre.
      </p>
    {:else}
      <p class="muted">Relance automatiquement une expédition toutes les 5 minutes, sans action du joueur.</p>
    {/if}
    <button disabled={game.money < nextAutoExpeditionCost} onclick={() => game.buyAutoExpeditionUpgrade()}>
      <Icon name="coin" size={16} /> Améliorer — {nextAutoExpeditionCost}
    </button>
  </section>
</div>

<h3 class="category-banner"><Icon name="search" size={18} /> Recherche</h3>
<div class="grid">
  <section class="card item item-loupe">
    <span class="item-icon"><Icon name="search" size={24} /></span>
    <h3>Loupe de recherche</h3>
    {#if game.upgrades.loupeLevel > 0}
      <p class="muted">
        Niveau {game.upgrades.loupeLevel} · +{loupeSpotBonusNow} indice{loupeSpotBonusNow > 1 ? 's' : ''} et
        -{loupeDecoyReductionNow} leurre{loupeDecoyReductionNow > 1 ? 's' : ''} par scène de fouille à la main.
      </p>
    {:else}
      <p class="muted">Plus d'indices-trouvailles et moins de leurres dans les scènes de fouille à la main.</p>
    {/if}
    {#if game.upgrades.loupeLevel < LOUPE_MAX_LEVEL}
      <button disabled={game.money < nextLoupeCost} onclick={() => game.buyLoupeUpgrade()}>
        <Icon name="coin" size={16} /> Améliorer — {nextLoupeCost}
      </button>
    {:else}
      <p class="muted">Niveau maximum atteint.</p>
    {/if}
  </section>

  <section class="card item item-piste">
    <span class="item-icon"><Icon name="map" size={24} /></span>
    <h3>Carnet de pistes</h3>
    {#if game.upgrades.pisteLevel > 0}
      <p class="muted">
        Niveau {game.upgrades.pisteLevel} · +{pisteSpotBonusNow} point{pisteSpotBonusNow > 1 ? 's' : ''} de départ
        et {pisteRespawnChanceNow}% de chance qu'un nouveau apparaisse après chaque clic.
      </p>
    {:else}
      <p class="muted">Plus de points dès le début d'une scène, et une chance qu'un nouveau apparaisse à chaque clic.</p>
    {/if}
    {#if game.upgrades.pisteLevel < PISTE_MAX_LEVEL}
      <button disabled={game.money < nextPisteCost} onclick={() => game.buyPisteUpgrade()}>
        <Icon name="coin" size={16} /> Améliorer — {nextPisteCost}
      </button>
    {:else}
      <p class="muted">Niveau maximum atteint.</p>
    {/if}
  </section>
</div>

<h3 class="category-banner"><Icon name="repeat" size={18} /> Automatisation</h3>
<div class="grid">
  <section class="card item item-auto-open">
    <span class="item-icon"><Icon name="backpack" size={24} /></span>
    <h3>Auto-ouverture de sacoche</h3>
    {#if game.upgrades.autoOpenLevel > 0}
      <p class="muted">
        Niveau {game.upgrades.autoOpenLevel} · ouvre chaque sacoche prête toutes les
        {autoOpenIntervalS}s, direct vers le plan de travail.
      </p>
    {:else}
      <p class="muted">
        Ouvre automatiquement les sacoches prêtes toutes les 5 minutes et dépose les trouvailles
        sur le plan de travail, sans passer par la pile de révélation.
      </p>
    {/if}
    <button disabled={game.money < nextAutoOpenCost} onclick={() => game.buyAutoOpenUpgrade()}>
      <Icon name="coin" size={16} /> Améliorer — {nextAutoOpenCost}
    </button>
  </section>

  <section class="card item item-autovente">
    <span class="item-icon"><Icon name="sparkle" size={24} /></span>
    <h3>Auto-vente des doublons</h3>
    {#if game.upgrades.autoSellLevel > 0}
      <p class="muted">Vend automatiquement les doublons : {autoSellCoveredLabel}.</p>
      <label class="toggle">
        <input
          type="checkbox"
          checked={game.upgrades.autoSellEnabled}
          onchange={(e) => game.setAutoSellEnabled(e.currentTarget.checked)}
        />
        Activer l'auto-vente
      </label>
    {:else}
      <p class="muted">Vend automatiquement les doublons d'une rareté, au même prix qu'une vente manuelle.</p>
    {/if}
    {#if game.upgrades.autoSellLevel < AUTO_SELL_MAX_LEVEL}
      <button disabled={game.money < nextAutoSellCost} onclick={() => game.buyAutoSellUpgrade()}>
        <Icon name="coin" size={16} /> + {autoSellNextLabel} — {nextAutoSellCost}
      </button>
    {:else}
      <p class="muted">Toutes les raretés sont couvertes.</p>
    {/if}
  </section>

  <section class="card item item-booster-skip">
    <span class="item-icon"><Icon name="fast-forward" size={24} /></span>
    <h3>Passer l'ouverture</h3>
    {#if game.upgrades.boosterSkipUnlocked}
      <p class="muted">Débloqué : un bouton dans le booster envoie d'un coup le reste vers le plan de travail.</p>
    {:else}
      <p class="muted">Débloque un bouton dans le booster pour envoyer d'un coup le reste des trouvailles vers le plan de travail, sans les révéler une à une.</p>
      <button disabled={game.money < BOOSTER_SKIP_COST} onclick={() => game.buyBoosterSkip()}>
        <Icon name="coin" size={16} /> Débloquer — {BOOSTER_SKIP_COST}
      </button>
    {/if}
  </section>
</div>

<h3 class="category-banner"><Icon name="coin" size={18} /> Commerce</h3>
<div class="grid">
  <section class="card item item-expertise">
    <span class="item-icon"><Icon name="coin" size={24} /></span>
    <h3>Carnet d'expertise</h3>
    <p class="muted">
      Niveau {game.upgrades.expertiseLevel} · multiplie la valeur de vente des doublons par ×{expertiseMultiplierNow}.
    </p>
    <button disabled={game.money < nextExpertiseCost} onclick={() => game.buyExpertiseUpgrade()}>
      <Icon name="coin" size={16} /> Améliorer — {nextExpertiseCost}
    </button>
  </section>
</div>

<p class="muted coming-soon">D'autres équipements (spécialisation, transport…) arriveront plus tard.</p>

<style>
  .category-banner {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 20px 0 10px;
    padding: 8px 16px;
    background: var(--vert-foret-dark);
    color: var(--texte-sur-fonce);
    border-radius: var(--radius-md);
    box-shadow: 4px 4px 0 rgba(var(--ombre-teinte), 0.25);
    font-family: var(--police-titre);
    font-size: 1rem;
  }
  .category-banner:first-of-type {
    margin-top: 10px;
  }

  .highlight {
    color: var(--ambre-dark);
    font-weight: 700;
  }

  .dim {
    font-size: 0.8rem;
    opacity: 0.8;
  }

  @media (max-width: 640px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }

  .item {
    --item-color: var(--vert-foret);
    text-align: center;
    border-color: var(--item-color);
    box-shadow: 5px 5px 0 var(--item-color);
  }
  .item-sacoche {
    --item-color: var(--vert-tendre-dark);
  }
  .item-jumelles {
    --item-color: var(--bleu-dark);
  }
  .item-loupe {
    --item-color: var(--rarete-exceptionnel);
  }
  .item-guide {
    --item-color: var(--rarete-rare);
  }
  .item-assistant {
    --item-color: var(--ambre-dark);
  }
  .item-auto-expedition {
    --item-color: var(--rarete-tres-rare);
  }
  .item-auto-open {
    --item-color: var(--rarete-peu-commun);
  }
  .item-autovente {
    --item-color: var(--terre-cuite-dark);
  }
  .item-booster-skip {
    --item-color: var(--vert-tendre-dark);
  }
  .item-piste {
    --item-color: var(--rarete-peu-commun);
  }
  .item-expertise {
    --item-color: var(--ambre-dark);
  }
  .item-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: var(--item-color);
    color: white;
    box-shadow: 3px 3px 0 rgba(var(--ombre-teinte), 0.3);
    margin-bottom: 10px;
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
