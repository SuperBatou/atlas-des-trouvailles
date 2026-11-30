<script lang="ts">
  import { game } from './gameState.svelte';
  import Icon, { type IconName } from './Icon.svelte';

  const ICONS: IconName[] = ['leaf', 'feather', 'bug', 'compass', 'binoculars', 'backpack'];

  interface CardState {
    id: number;
    icon: IconName;
    flipped: boolean;
    matched: boolean;
  }

  function shuffledDeck(): CardState[] {
    const deck = ICONS.flatMap((icon, i) => [
      { id: i * 2, icon, flipped: false, matched: false },
      { id: i * 2 + 1, icon, flipped: false, matched: false },
    ]);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  let status = $state<'idle' | 'playing' | 'done'>('idle');
  let cards = $state<CardState[]>([]);
  let moves = $state(0);
  let flippedIds = $state<number[]>([]);
  let busy = $state(false);
  let reward = $state(0);

  function start() {
    cards = shuffledDeck();
    moves = 0;
    flippedIds = [];
    busy = false;
    reward = 0;
    status = 'playing';
  }

  function flip(cardId: number) {
    if (busy || status !== 'playing') return;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    cards = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    flippedIds = [...flippedIds, cardId];
    if (flippedIds.length < 2) return;

    moves += 1;
    busy = true;
    const [firstId, secondId] = flippedIds;
    const first = cards.find((c) => c.id === firstId);
    const second = cards.find((c) => c.id === secondId);
    const isMatch = !!first && !!second && first.icon === second.icon;

    setTimeout(
      () => {
        cards = cards.map((c) =>
          c.id === firstId || c.id === secondId ? { ...c, matched: isMatch, flipped: isMatch } : c
        );
        flippedIds = [];
        busy = false;
        if (cards.every((c) => c.matched)) finish();
      },
      isMatch ? 350 : 700
    );
  }

  function finish() {
    reward = Math.max(10, 50 - Math.max(0, moves - ICONS.length) * 3);
    game.rewardMiniGame(reward, 'Mémoire des indices');
    status = 'done';
  }
</script>

<section class="card minigame">
  <h3><Icon name="leaf" size={18} /> Mémoire des indices</h3>
  <p class="muted">Retrouve les paires d'indices de terrain. Moins de coups, plus de pièces.</p>

  {#if status === 'idle'}
    <button onclick={start}><Icon name="sparkle" size={16} /> Lancer la partie</button>
  {:else if status === 'playing'}
    <p class="muted">Coups joués : {moves}</p>
    <div class="memory-grid">
      {#each cards as c (c.id)}
        <button
          class="memory-card"
          class:revealed={c.flipped || c.matched}
          class:matched={c.matched}
          disabled={c.matched}
          onclick={() => flip(c.id)}
          aria-label="Retourner la carte"
        >
          {#if c.flipped || c.matched}
            <Icon name={c.icon} size={22} />
          {:else}
            <Icon name="leaf" size={14} />
          {/if}
        </button>
      {/each}
    </div>
  {:else}
    <p class="result">
      Terminé en {moves} coups : <Icon name="coin" size={16} /> +{reward} pièces !
    </p>
    <button onclick={start}><Icon name="repeat" size={16} /> Rejouer</button>
  {/if}
</section>

<style>
  .minigame {
    border-color: var(--vert-tendre-dark);
    box-shadow: 5px 5px 0 var(--vert-tendre-dark);
  }

  .memory-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 10px;
  }

  .memory-card,
  .memory-card:hover,
  .memory-card:focus-visible,
  .memory-card:active {
    all: unset;
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    cursor: pointer;
    background: var(--vert-tendre);
    color: var(--papier-blanc);
    border: 2px solid var(--vert-tendre-dark);
    border-radius: 10px;
    box-sizing: border-box;
  }
  .memory-card:hover,
  .memory-card:focus-visible {
    transform: translate(-1px, -1px);
  }

  .memory-card.revealed,
  .memory-card.revealed:hover,
  .memory-card.revealed:focus-visible {
    background: var(--papier-blanc);
    color: var(--vert-foret);
  }

  .memory-card.matched,
  .memory-card.matched:hover,
  .memory-card.matched:focus-visible {
    background: var(--ambre);
    color: white;
    cursor: default;
    transform: none;
  }

  .result {
    font-weight: 700;
    color: var(--terre-cuite-dark);
    display: flex;
    align-items: center;
    gap: 6px;
  }
</style>
