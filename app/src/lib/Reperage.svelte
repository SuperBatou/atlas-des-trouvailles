<script lang="ts">
  import { game } from './gameState.svelte';
  import Icon from './Icon.svelte';

  // Façon démineur : chaque case sûre révélée indique combien de leurres se
  // cachent parmi ses voisines (8-adjacence), de quoi déduire où cliquer sans
  // épuiser le droit à l'erreur. Valeurs provisoires, non calibrées.
  const SIZE = 5;
  const LEURRES_COUNT = 5;
  const MAX_ERRORS = 2;
  const CLEAR_BONUS = 15;

  interface Cell {
    leurre: boolean;
    revealed: boolean;
    adjacent: number;
  }

  let status = $state<'idle' | 'playing' | 'done'>('idle');
  let cells = $state<Cell[]>([]);
  let errors = $state(0);
  let outcome = $state<'cleared' | 'failed' | null>(null);
  let reward = $state(0);

  function neighborsOf(index: number): number[] {
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    const result: number[] = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) result.push(r * SIZE + c);
      }
    }
    return result;
  }

  function start() {
    const leurreIndexes = new Set<number>();
    while (leurreIndexes.size < LEURRES_COUNT) {
      leurreIndexes.add(Math.floor(Math.random() * SIZE * SIZE));
    }
    const fresh: Cell[] = Array.from({ length: SIZE * SIZE }, (_, i) => ({
      leurre: leurreIndexes.has(i),
      revealed: false,
      adjacent: 0,
    }));
    for (let i = 0; i < fresh.length; i++) {
      if (!fresh[i].leurre) {
        fresh[i].adjacent = neighborsOf(i).filter((n) => fresh[n].leurre).length;
      }
    }
    cells = fresh;
    errors = 0;
    outcome = null;
    reward = 0;
    status = 'playing';
  }

  function floodFillFrom(startIndex: number): Set<number> {
    const toReveal = new Set<number>([startIndex]);
    const queue = [startIndex];
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (cells[current].adjacent === 0) {
        for (const n of neighborsOf(current)) {
          if (!cells[n].leurre && !toReveal.has(n)) {
            toReveal.add(n);
            queue.push(n);
          }
        }
      }
    }
    return toReveal;
  }

  function reveal(index: number) {
    if (status !== 'playing') return;
    const cell = cells[index];
    if (cell.revealed) return;

    if (cell.leurre) {
      cells = cells.map((c, i) => (i === index ? { ...c, revealed: true } : c));
      errors += 1;
      if (errors >= MAX_ERRORS) finish('failed');
      return;
    }

    const toReveal = floodFillFrom(index);
    const updated = cells.map((c, i) => (toReveal.has(i) ? { ...c, revealed: true } : c));
    cells = updated;

    if (updated.every((c) => c.leurre || c.revealed)) finish('cleared');
  }

  function finish(result: 'cleared' | 'failed') {
    outcome = result;
    status = 'done';
    const revealedSafe = cells.filter((c) => !c.leurre && c.revealed).length;
    reward = revealedSafe * 3 + (result === 'cleared' ? CLEAR_BONUS : 0);
    if (reward > 0) game.rewardMiniGame(reward, 'Repérage');
  }

  function numberClass(adjacent: number): string {
    if (adjacent === 0) return '';
    return adjacent <= 2 ? 'low' : 'high';
  }
</script>

<section class="card minigame">
  <h3><Icon name="search" size={18} /> Repérage</h3>
  <p class="muted">
    Des leurres se cachent dans la grille. Chaque case sûre indique combien de leurres se cachent
    juste à côté — déduis où cliquer sans épuiser ton droit à l'erreur.
  </p>

  {#if status === 'idle'}
    <button onclick={start}><Icon name="sparkle" size={16} /> Lancer la partie</button>
  {:else if status === 'playing'}
    <p class="muted">
      Erreurs : {errors}/{MAX_ERRORS} · Cases sûres révélées :
      {cells.filter((c) => !c.leurre && c.revealed).length}/{cells.filter((c) => !c.leurre).length}
    </p>
    <div class="reperage-grid">
      {#each cells as c, i (i)}
        <button
          class="reperage-cell"
          class:revealed={c.revealed}
          class:leurre={c.revealed && c.leurre}
          disabled={c.revealed}
          onclick={() => reveal(i)}
          aria-label="Case de repérage"
        >
          {#if c.revealed}
            {#if c.leurre}
              <Icon name="bug" size={18} />
            {:else if c.adjacent > 0}
              <span class={numberClass(c.adjacent)}>{c.adjacent}</span>
            {/if}
          {/if}
        </button>
      {/each}
    </div>
  {:else}
    {#if outcome === 'cleared'}
      <p class="result">
        Grille entièrement repérée : <Icon name="coin" size={16} /> +{reward} pièces !
      </p>
    {:else}
      <p class="result lost">
        Trop de leurres trouvés : <Icon name="coin" size={16} /> +{reward} pièce{reward > 1 ? 's' : ''} quand même,
        pour les cases repérées avant l'erreur de trop.
      </p>
    {/if}
    <button onclick={start}><Icon name="repeat" size={16} /> Rejouer</button>
  {/if}
</section>

<style>
  .minigame {
    border-color: var(--vert-tendre-dark);
    box-shadow: 5px 5px 0 var(--vert-tendre-dark);
  }

  .reperage-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
    margin-top: 10px;
    max-width: 260px;
  }

  .reperage-cell,
  .reperage-cell:hover,
  .reperage-cell:focus-visible,
  .reperage-cell:active {
    all: unset;
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    cursor: pointer;
    background: var(--vert-tendre);
    border: 2px solid var(--vert-tendre-dark);
    border-radius: 8px;
    color: var(--papier-blanc);
    font-weight: 800;
    box-sizing: border-box;
  }
  .reperage-cell:hover,
  .reperage-cell:focus-visible {
    transform: translate(-1px, -1px);
  }

  .reperage-cell.revealed,
  .reperage-cell.revealed:hover,
  .reperage-cell.revealed:focus-visible {
    background: var(--papier-blanc);
    cursor: default;
    transform: none;
  }

  .reperage-cell.leurre,
  .reperage-cell.leurre:hover,
  .reperage-cell.leurre:focus-visible {
    background: var(--terre-cuite);
    color: white;
  }

  .reperage-cell .low {
    color: var(--vert-foret);
  }
  .reperage-cell .high {
    color: var(--terre-cuite-dark);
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
