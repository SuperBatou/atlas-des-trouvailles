<script lang="ts">
  import Icon from './Icon.svelte';

  // Positions purement illustratives (pas de géométrie officielle vérifiée, voir
  // data/AUDIT_SOURCES.md). Seule la Forêt d'Orient a des espèces réellement sourcées.
  const ZONES = [
    { id: 'zone-foret-orient', nom: "Forêt d'Orient", xPct: 56, yPct: 64, active: true },
    { id: 'zone-montagne-de-reims', nom: 'Montagne de Reims', xPct: 62, yPct: 40, active: false },
    { id: 'zone-vosges-du-nord', nom: 'Vosges du Nord', xPct: 74, yPct: 26, active: false },
  ] as const;

  let { onSelectZone }: { onSelectZone: (zoneId: string) => void } = $props();
</script>

<section class="card">
  <div class="card-title-row">
    <h2><Icon name="map" /> Carte du Grand Est</h2>
    <span class="accent-label">en expédition…</span>
  </div>
  <p class="muted">
    Carte stylisée, non géographique — positions illustratives, les périmètres officiels
    restent à vérifier. Seule la Forêt d'Orient a des espèces sourcées pour l'instant.
  </p>

  <div class="map">
    <div class="compass"><Icon name="compass" size={22} /></div>
    {#each ZONES as z (z.id)}
      <button
        class="pin"
        class:disabled={!z.active}
        style={`left:${z.xPct}%; top:${z.yPct}%`}
        disabled={!z.active}
        onclick={() => onSelectZone(z.id)}
      >
        <span class="pin-dot"></span>
        {z.nom}
        {#if !z.active}<em>bientôt</em>{/if}
      </button>
    {/each}
  </div>
</section>

<style>
  .map {
    position: relative;
    height: 300px;
    border-radius: var(--radius-md);
    border: 1px solid var(--papier-fonce);
    overflow: hidden;
    background:
      radial-gradient(circle at 20% 75%, rgba(122, 156, 94, 0.45), transparent 42%),
      radial-gradient(circle at 60% 35%, rgba(217, 164, 65, 0.22), transparent 45%),
      radial-gradient(circle at 85% 80%, rgba(63, 108, 130, 0.18), transparent 40%),
      linear-gradient(155deg, var(--papier-carte) 0%, #ddd0ac 100%);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.4);
  }

  .compass {
    position: absolute;
    top: 12px;
    right: 14px;
    color: var(--vert-foret);
    opacity: 0.55;
  }

  .pin {
    position: absolute;
    transform: translate(-50%, -100%);
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--vert-foret);
    color: white;
    border-radius: 999px;
    padding: 7px 12px 7px 10px;
    font-size: 0.82rem;
    white-space: nowrap;
    box-shadow: var(--shadow-md);
  }

  .pin::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    width: 9px;
    height: 9px;
    background: inherit;
    clip-path: polygon(0 0, 100% 0, 50% 100%);
  }

  .pin-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--ambre);
    flex-shrink: 0;
  }

  .pin em {
    font-style: normal;
    color: rgba(255, 255, 255, 0.65);
    font-size: 0.75em;
  }

  .pin:hover:not(:disabled) {
    transform: translate(-50%, -103%);
  }

  .pin.disabled {
    background: var(--papier-fonce);
    color: var(--texte-doux);
  }
  .pin.disabled .pin-dot {
    background: var(--texte-doux);
  }
</style>
