<script lang="ts">
  import { onDestroy } from 'svelte';
  import { game } from './gameState.svelte';
  import Icon from './Icon.svelte';

  const GRID_SIZE = 9;
  const ROUND_MS = 20_000;

  let status = $state<'idle' | 'playing' | 'done'>('idle');
  let activeCell = $state<number | null>(null);
  let hits = $state(0);
  let misses = $state(0);
  let remainingMs = $state(ROUND_MS);
  let reward = $state(0);

  let spawnTimer: ReturnType<typeof setTimeout> | undefined;
  let countdownTimer: ReturnType<typeof setInterval> | undefined;
  let roundEndsAt = 0;

  function clearTimers() {
    clearTimeout(spawnTimer);
    clearInterval(countdownTimer);
  }

  function scheduleSpawn() {
    const delay = 500 + Math.random() * 500;
    spawnTimer = setTimeout(() => {
      if (activeCell !== null) misses += 1;
      activeCell = Math.floor(Math.random() * GRID_SIZE);
      scheduleSpawn();
    }, delay);
  }

  function start() {
    hits = 0;
    misses = 0;
    reward = 0;
    activeCell = null;
    remainingMs = ROUND_MS;
    roundEndsAt = Date.now() + ROUND_MS;
    status = 'playing';
    clearTimers();
    scheduleSpawn();
    countdownTimer = setInterval(() => {
      remainingMs = Math.max(0, roundEndsAt - Date.now());
      if (remainingMs <= 0) finish();
    }, 100);
  }

  function hit(cellId: number) {
    if (status !== 'playing' || activeCell !== cellId) return;
    hits += 1;
    activeCell = null;
  }

  function finish() {
    clearTimers();
    status = 'done';
    reward = Math.min(60, hits * 3);
    if (reward > 0) game.rewardMiniGame(reward, 'Chasse éclair');
  }

  onDestroy(clearTimers);
</script>

<section class="card minigame">
  <h3><Icon name="bug" size={18} /> Chasse éclair</h3>
  <p class="muted">Clique l'indice qui s'allume avant qu'il ne disparaisse. 20 secondes, chrono !</p>

  {#if status === 'idle'}
    <button onclick={start}><Icon name="sparkle" size={16} /> Lancer la partie</button>
  {:else if status === 'playing'}
    <p class="muted">Temps restant : {Math.ceil(remainingMs / 1000)}s · Trouvés : {hits} · Ratés : {misses}</p>
    <div class="reaction-grid">
      {#each Array(GRID_SIZE) as _, i (i)}
        <button
          class="reaction-cell"
          class:active={activeCell === i}
          onclick={() => hit(i)}
          aria-label="Case de chasse"
        >
          {#if activeCell === i}
            <Icon name="bug" size={22} />
          {/if}
        </button>
      {/each}
    </div>
  {:else}
    <p class="result">
      {hits} indice{hits > 1 ? 's' : ''} repéré{hits > 1 ? 's' : ''} : <Icon name="coin" size={16} /> +{reward} pièces !
    </p>
    <button onclick={start}><Icon name="repeat" size={16} /> Rejouer</button>
  {/if}
</section>

<style>
  .minigame {
    border-color: var(--terre-cuite-dark);
    box-shadow: 5px 5px 0 var(--terre-cuite-dark);
  }

  .reaction-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin-top: 10px;
    max-width: 240px;
  }

  .reaction-cell,
  .reaction-cell:hover,
  .reaction-cell:focus-visible,
  .reaction-cell:active {
    all: unset;
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    cursor: pointer;
    background: var(--papier-fonce);
    border: 2px solid var(--terre-cuite-dark);
    border-radius: 10px;
    color: transparent;
    box-sizing: border-box;
  }

  .reaction-cell.active,
  .reaction-cell.active:hover,
  .reaction-cell.active:focus-visible {
    background: var(--terre-cuite);
    color: white;
    animation: pop-in 0.15s ease both;
  }

  .result {
    font-weight: 700;
    color: var(--terre-cuite-dark);
    display: flex;
    align-items: center;
    gap: 6px;
  }
</style>
