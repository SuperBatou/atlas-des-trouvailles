<script lang="ts">
  import { game } from './gameState.svelte';
  import Icon from './Icon.svelte';

  // Gestion de ressources sur un nombre fixe de créneaux : "Observer" est sûr
  // mais modeste, "Récolter" rapporte gros mais sa réussite chute avec la
  // fatigue, "Se reposer" ne rapporte rien mais remet la fatigue à zéro. Le
  // joueur doit doser l'enchaînement plutôt que suivre un seul chemin optimal
  // fixe. Valeurs provisoires, non calibrées.
  const SLOTS = 5;
  const FATIGUE_MAX = 4;
  const BASE_SUCCESS = 0.7;
  const FATIGUE_PENALTY = 0.15;

  let status = $state<'idle' | 'playing' | 'done'>('idle');
  let slot = $state(0);
  let fatigue = $state(0);
  let pot = $state(0);
  let log = $state<string[]>([]);
  let reward = $state(0);

  const successChance = $derived(Math.max(0.1, BASE_SUCCESS - fatigue * FATIGUE_PENALTY));
  const successPct = $derived(Math.round(successChance * 100));

  function start() {
    status = 'playing';
    slot = 0;
    fatigue = 0;
    pot = 0;
    log = [];
    reward = 0;
  }

  function pushLog(entry: string) {
    log = [entry, ...log].slice(0, SLOTS);
  }

  function advanceSlot() {
    slot += 1;
    if (slot >= SLOTS) finish();
  }

  function observer() {
    if (status !== 'playing') return;
    const gain = 6 + Math.floor(Math.random() * 5);
    pot += gain;
    pushLog(`Observer : +${gain} pièces.`);
    advanceSlot();
  }

  function recolter() {
    if (status !== 'playing') return;
    const success = Math.random() < successChance;
    fatigue = Math.min(FATIGUE_MAX, fatigue + 1);
    if (success) {
      const gain = 18 + Math.floor(Math.random() * 9);
      pot += gain;
      pushLog(`Récolter : réussi, +${gain} pièces.`);
    } else {
      pushLog('Récolter : échec, rien cette fois.');
    }
    advanceSlot();
  }

  function reposer() {
    if (status !== 'playing') return;
    fatigue = 0;
    pushLog('Repos : fatigue remise à zéro.');
    advanceSlot();
  }

  function finish() {
    status = 'done';
    reward = Math.min(70, pot);
    if (reward > 0) game.rewardMiniGame(reward, 'Expédition tactique');
  }
</script>

<section class="card minigame">
  <h3><Icon name="gear" size={18} /> Expédition tactique</h3>
  <p class="muted">
    5 créneaux, 3 choix : observe à coup sûr, récolte gros mais risqué, ou repose-toi pour repartir
    frais. La fatigue fait chuter tes chances si tu enchaînes sans te reposer.
  </p>

  {#if status === 'idle'}
    <button onclick={start}><Icon name="sparkle" size={16} /> Partir en expédition</button>
  {:else if status === 'playing'}
    <p class="stat-line">
      Créneau {slot + 1}/{SLOTS} · Butin : <Icon name="coin" size={15} /> {pot} · Fatigue : {fatigue}/{FATIGUE_MAX}
    </p>
    <div class="action-row">
      <button onclick={observer}><Icon name="binoculars" size={16} /> Observer (+6 à 10, sûr)</button>
      <button class="secondary" onclick={recolter}>
        <Icon name="backpack" size={16} /> Récolter ({successPct}% · +18 à 26)
      </button>
      <button class="ghost ghost-rest" onclick={reposer}>
        <Icon name="clock" size={16} /> Se reposer (fatigue à 0)
      </button>
    </div>
    {#if log.length > 0}
      <ul class="tactic-log">
        {#each log as entry (entry)}
          <li>{entry}</li>
        {/each}
      </ul>
    {/if}
  {:else}
    <p class="result">
      Expédition terminée, butin {pot} : <Icon name="coin" size={16} /> +{reward} pièces !
    </p>
    <button onclick={start}><Icon name="repeat" size={16} /> Rejouer</button>
  {/if}
</section>

<style>
  .minigame {
    border-color: var(--ambre-dark);
    box-shadow: 5px 5px 0 var(--ambre-dark);
  }

  .stat-line {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    margin-top: 8px;
    flex-wrap: wrap;
  }

  .action-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 6px;
  }

  .ghost-rest {
    border: 2px solid var(--ambre-dark);
  }

  .tactic-log {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 0.85rem;
    color: var(--texte-doux);
  }

  .result {
    font-weight: 700;
    color: var(--terre-cuite-dark);
    display: flex;
    align-items: center;
    gap: 6px;
  }
</style>
