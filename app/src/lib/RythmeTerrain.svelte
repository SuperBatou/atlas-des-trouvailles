<script lang="ts">
  import { onDestroy } from 'svelte';
  import { game } from './gameState.svelte';
  import Icon from './Icon.svelte';

  // Jeu de rythme visuel (pas de son, aucun chant d'oiseau simulé) : un repère
  // fait des allers-retours sur une barre, il faut taper pile quand il passe
  // dans la zone cible. La vitesse augmente à chaque coup réussi — le combo
  // ajoute un bonus, remis à zéro au moindre raté. Valeurs provisoires.
  const ROUND_BEATS = 12;
  const TARGET_HALF_WIDTH = 12;
  const PERFECT_HALF_WIDTH = 4;
  const BASE_SPEED = 70;
  const SPEED_INCREMENT = 6;
  const MAX_COMBO_BONUS = 5;

  let status = $state<'idle' | 'playing' | 'done'>('idle');
  let beat = $state(0);
  let score = $state(0);
  let combo = $state(0);
  let bestCombo = $state(0);
  let feedback = $state<'perfect' | 'good' | 'miss' | null>(null);
  let reward = $state(0);
  let markerPos = $state(0);

  let speed = BASE_SPEED;
  let direction = 1;
  let rafId: number | undefined;
  let lastTs = 0;
  let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  function stopLoop() {
    if (rafId !== undefined) cancelAnimationFrame(rafId);
    rafId = undefined;
  }

  function loop(ts: number) {
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    markerPos += direction * speed * dt;
    if (markerPos >= 100) {
      markerPos = 100;
      direction = -1;
    } else if (markerPos <= 0) {
      markerPos = 0;
      direction = 1;
    }
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    stopLoop();
    clearTimeout(feedbackTimer);
    status = 'playing';
    beat = 0;
    score = 0;
    combo = 0;
    bestCombo = 0;
    feedback = null;
    reward = 0;
    markerPos = 0;
    direction = 1;
    speed = BASE_SPEED;
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function tap() {
    if (status !== 'playing' || feedback) return;
    const distance = Math.abs(markerPos - 50);
    let basePoints = 0;
    if (distance <= PERFECT_HALF_WIDTH) {
      feedback = 'perfect';
      basePoints = 3;
    } else if (distance <= TARGET_HALF_WIDTH) {
      feedback = 'good';
      basePoints = 1;
    } else {
      feedback = 'miss';
      basePoints = 0;
    }
    if (basePoints > 0) {
      score += basePoints + Math.min(combo, MAX_COMBO_BONUS);
      combo += 1;
      bestCombo = Math.max(bestCombo, combo);
    } else {
      combo = 0;
    }
    beat += 1;
    speed += SPEED_INCREMENT;
    if (beat >= ROUND_BEATS) {
      finish();
    } else {
      feedbackTimer = setTimeout(() => {
        feedback = null;
      }, 220);
    }
  }

  function finish() {
    stopLoop();
    clearTimeout(feedbackTimer);
    status = 'done';
    reward = Math.min(60, score);
    if (reward > 0) game.rewardMiniGame(reward, 'Rythme de terrain');
  }

  onDestroy(() => {
    stopLoop();
    clearTimeout(feedbackTimer);
  });
</script>

<section class="card minigame">
  <h3><Icon name="sparkle" size={18} /> Rythme de terrain</h3>
  <p class="muted">
    Tape pile quand le repère passe dans la zone cible. La cadence s'accélère à chaque coup réussi
    — enchaîne les combos avant de perdre le rythme.
  </p>

  {#if status === 'idle'}
    <button onclick={start}><Icon name="sparkle" size={16} /> Lancer la partie</button>
  {:else if status === 'playing'}
    <p class="muted">
      Battement {beat + 1}/{ROUND_BEATS} · Score : {score} · Combo : {combo}
    </p>
    <div class="rhythm-track">
      <div class="target-zone"></div>
      <div class="perfect-zone"></div>
      <div class="marker" style={`left:${markerPos}%`}></div>
    </div>
    <button
      class="tap-btn"
      class:perfect={feedback === 'perfect'}
      class:good={feedback === 'good'}
      class:miss={feedback === 'miss'}
      onclick={tap}
    >
      {#if feedback === 'perfect'}
        Parfait !
      {:else if feedback === 'good'}
        Bien !
      {:else if feedback === 'miss'}
        Raté...
      {:else}
        Taper !
      {/if}
    </button>
  {:else}
    <p class="result">
      Meilleur combo {bestCombo} : <Icon name="coin" size={16} /> +{reward} pièces !
    </p>
    <button onclick={start}><Icon name="repeat" size={16} /> Rejouer</button>
  {/if}
</section>

<style>
  .minigame {
    border-color: var(--bleu-dark);
    box-shadow: 5px 5px 0 var(--bleu-dark);
  }

  .rhythm-track {
    position: relative;
    width: 100%;
    height: 18px;
    margin: 10px 0;
    background: var(--papier-fonce);
    border-radius: 999px;
    overflow: visible;
  }

  .target-zone {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 38%;
    width: 24%;
    background: var(--bleu);
    opacity: 0.35;
    border-radius: 6px;
  }

  .perfect-zone {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 46%;
    width: 8%;
    background: var(--bleu);
    opacity: 0.6;
    border-radius: 4px;
  }

  .marker {
    position: absolute;
    top: -4px;
    bottom: -4px;
    width: 4px;
    background: var(--terre-cuite-dark);
    border-radius: 2px;
    transform: translateX(-50%);
  }

  .tap-btn {
    width: 100%;
    justify-content: center;
    font-size: 1.05rem;
    padding: 14px;
    background: var(--bleu);
  }
  .tap-btn:hover:not(:disabled) {
    background: var(--bleu-dark);
  }
  .tap-btn.perfect {
    background: var(--ambre);
  }
  .tap-btn.good {
    background: var(--vert-tendre);
  }
  .tap-btn.miss {
    background: var(--papier-fonce);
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
