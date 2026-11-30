<script lang="ts">
  import { game } from './gameState.svelte';
  import { QUESTS, ACHIEVEMENTS } from './progression';
  import Icon from './Icon.svelte';

  let section = $state<'quetes' | 'succes'>('quetes');

  const snapshot = $derived(game.progressionSnapshot);
  const questsSorted = $derived(
    [...QUESTS].sort((a, b) => Number(!!game.questsClaimed[a.id]) - Number(!!game.questsClaimed[b.id]))
  );
  const questsDone = $derived(QUESTS.filter((q) => game.questsClaimed[q.id]).length);
  const achievementsDone = $derived(
    ACHIEVEMENTS.filter((a) => game.achievementsUnlocked[a.id]).length
  );
</script>

<section class="card">
  <h2><Icon name="flag" /> Succès & quêtes</h2>
  <p class="muted">Des objectifs pour guider ta progression et récompenser ta collection.</p>
  <div class="mode-toggle">
    <button class:active={section === 'quetes'} onclick={() => (section = 'quetes')}>
      <Icon name="flag" size={15} /> Quêtes ({questsDone}/{QUESTS.length})
    </button>
    <button class:active={section === 'succes'} onclick={() => (section = 'succes')}>
      <Icon name="sparkle" size={15} /> Succès ({achievementsDone}/{ACHIEVEMENTS.length})
    </button>
  </div>
</section>

{#if section === 'quetes'}
  <div class="stack">
    {#each questsSorted as q (q.id)}
      {@const done = !!game.questsClaimed[q.id]}
      {@const ready = !done && q.condition(snapshot)}
      <section class="card quest" class:done class:ready>
        <div class="quest-main">
          <span class="quest-icon"><Icon name={done ? 'check' : 'flag'} size={18} /></span>
          <div>
            <h3>
              {q.titre}
              {#if q.niveau}<span class="niveau-badge">Niveau {q.niveau}/{q.niveauTotal}</span>{/if}
            </h3>
            <p class="muted">{q.description}</p>
          </div>
        </div>
        {#if done}
          <span class="badge">Réclamée</span>
        {:else}
          <button disabled={!ready} onclick={() => game.claimQuest(q.id)}>
            <Icon name="coin" size={16} /> Réclamer — {q.recompense}
          </button>
        {/if}
      </section>
    {/each}
  </div>
{:else}
  <div class="grid">
    {#each ACHIEVEMENTS as a (a.id)}
      {@const unlocked = !!game.achievementsUnlocked[a.id]}
      <section class="card achievement" class:unlocked>
        <span class="ach-icon"><Icon name={unlocked ? 'sparkle' : 'lock'} size={24} /></span>
        <h3>{a.titre}</h3>
        <p class="muted">{a.description}</p>
        {#if a.recompense > 0}
          <p class="reward">{unlocked ? 'Obtenu !' : `+${a.recompense} à l'obtention`}</p>
        {/if}
      </section>
    {/each}
  </div>
{/if}

<style>
  .mode-toggle {
    display: flex;
    gap: 6px;
    margin-top: 10px;
    flex-wrap: wrap;
  }
  .mode-toggle button,
  .mode-toggle button:hover,
  .mode-toggle button:focus-visible,
  .mode-toggle button:active {
    all: unset;
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    padding: 7px 12px;
    border: 2px solid var(--vert-foret);
    border-radius: 8px;
    color: var(--vert-foret);
    background: var(--papier-blanc);
    font-size: 0.85rem;
    font-weight: 600;
    box-sizing: border-box;
  }
  .mode-toggle button:hover,
  .mode-toggle button:focus-visible {
    background: var(--papier-fonce);
  }
  .mode-toggle button.active,
  .mode-toggle button.active:hover,
  .mode-toggle button.active:focus-visible,
  .mode-toggle button.active:active {
    background: var(--vert-foret);
    color: var(--texte-sur-fonce);
  }

  .quest {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    border-color: var(--bleu-dark);
    box-shadow: 4px 4px 0 var(--bleu-dark);
  }
  .quest.ready {
    border-color: var(--ambre-dark);
    box-shadow: 4px 4px 0 var(--ambre-dark);
  }
  .quest.done {
    opacity: 0.7;
  }

  .quest-main {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .quest-main h3 {
    margin-bottom: 2px;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .niveau-badge {
    font-family: var(--police-corps);
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--texte-sur-fonce);
    background: var(--bleu-dark);
    border-radius: 999px;
    padding: 2px 9px;
  }
  .quest.done .niveau-badge {
    background: var(--vert-foret);
  }
  .quest.ready .niveau-badge {
    background: var(--ambre-dark);
  }

  .quest-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--bleu-dark);
    color: white;
  }
  .quest.done .quest-icon {
    background: var(--vert-foret);
  }

  .achievement {
    text-align: center;
    opacity: 0.55;
    border-color: var(--papier-fonce);
  }
  .achievement.unlocked {
    opacity: 1;
    border-color: var(--ambre-dark);
    box-shadow: 5px 5px 0 var(--ambre-dark);
    animation: pop-in 0.3s ease both;
  }

  .ach-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--papier-fonce);
    color: var(--texte-doux);
    margin-bottom: 8px;
  }
  .achievement.unlocked .ach-icon {
    background: var(--ambre-dark);
    color: white;
  }

  .reward {
    font-weight: 700;
    font-size: 0.85rem;
    color: var(--terre-cuite-dark);
    margin: 0;
  }
</style>
