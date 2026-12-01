<script lang="ts">
  import { game } from './gameState.svelte';
  import Icon from './Icon.svelte';

  // Push-your-luck : chaque pas rapporte plus, mais le risque d'une "mauvaise
  // rencontre" (qui fait tout perdre) grimpe aussi — au joueur de choisir entre
  // avancer encore ou rentrer avec le butin accumulé. Valeurs provisoires, non
  // calibrées par simulation (voir economy.ts pour la même réserve).
  const STEP_BASE_RISK = 0.08;
  const STEP_RISK_INCREMENT = 0.07;
  const MAX_RISK = 0.75;

  function riskAtStep(step: number): number {
    return Math.min(MAX_RISK, STEP_BASE_RISK + (step - 1) * STEP_RISK_INCREMENT);
  }

  function stepGain(step: number): number {
    const min = 4 * step;
    const max = 8 * step;
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  let status = $state<'idle' | 'playing' | 'done'>('idle');
  let step = $state(0);
  let pot = $state(0);
  let outcome = $state<'banked' | 'lost' | null>(null);
  let reward = $state(0);

  const nextRisk = $derived(riskAtStep(step + 1));
  const nextRiskPct = $derived(Math.round(nextRisk * 100));

  function start() {
    status = 'playing';
    step = 0;
    pot = 0;
    outcome = null;
    reward = 0;
  }

  function advance() {
    if (status !== 'playing') return;
    if (Math.random() < nextRisk) {
      outcome = 'lost';
      status = 'done';
      reward = 0;
      return;
    }
    step += 1;
    pot += stepGain(step);
  }

  function bank() {
    if (status !== 'playing' || pot <= 0) return;
    outcome = 'banked';
    status = 'done';
    reward = pot;
    game.rewardMiniGame(reward, 'Expédition à risque');
  }
</script>

<section class="card minigame">
  <h3><Icon name="compass" size={18} /> Expédition à risque</h3>
  <p class="muted">
    Avance pas à pas pour faire grossir le butin — mais plus tu avances, plus le risque de rentrer
    bredouille augmente. À toi de savoir quand t'arrêter.
  </p>

  {#if status === 'idle'}
    <button onclick={start}><Icon name="sparkle" size={16} /> Partir en expédition</button>
  {:else if status === 'playing'}
    <p class="stat-line">
      Étape {step} · Butin : <Icon name="coin" size={15} /> {pot} pièces
    </p>
    <div class="risk-gauge"><span class="risk-fill" style={`width:${nextRiskPct}%`}></span></div>
    <p class="muted risk-label">Risque de la prochaine étape : {nextRiskPct}%</p>
    <div class="action-row">
      <button onclick={advance}><Icon name="binoculars" size={16} /> Avancer</button>
      {#if pot > 0}
        <button class="secondary" onclick={bank}>
          <Icon name="backpack" size={16} /> Rentrer avec le butin
        </button>
      {/if}
    </div>
  {:else}
    {#if outcome === 'banked'}
      <p class="result">
        Rentré après {step} étape{step > 1 ? 's' : ''} : <Icon name="coin" size={16} /> +{reward} pièces !
      </p>
    {:else}
      <p class="result lost">Mauvaise rencontre à l'étape {step + 1} : tu rentres bredouille.</p>
    {/if}
    <button onclick={start}><Icon name="repeat" size={16} /> Rejouer</button>
  {/if}
</section>

<style>
  .minigame {
    border-color: var(--terre-cuite-dark);
    box-shadow: 5px 5px 0 var(--terre-cuite-dark);
  }

  .stat-line {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    margin-top: 8px;
  }

  .risk-gauge {
    display: block;
    width: 100%;
    height: 12px;
    border-radius: 999px;
    background: var(--papier-fonce);
    overflow: hidden;
    margin: 6px 0 2px;
  }
  .risk-fill {
    display: block;
    height: 100%;
    background: var(--terre-cuite);
    transition: width 0.2s ease;
  }

  .risk-label {
    margin-bottom: 10px;
  }

  .action-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .result {
    font-weight: 700;
    color: var(--terre-cuite-dark);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .result.lost {
    color: var(--texte-doux);
  }
</style>
