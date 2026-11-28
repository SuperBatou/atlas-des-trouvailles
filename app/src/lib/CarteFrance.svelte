<script lang="ts">
  // Positions purement illustratives (pas de géométrie officielle vérifiée, voir
  // data/AUDIT_SOURCES.md). Seule la Forêt d'Orient a des espèces réellement sourcées.
  const ZONES = [
    { id: 'zone-foret-orient', nom: "Forêt d'Orient", xPct: 58, yPct: 62, active: true },
    { id: 'zone-montagne-de-reims', nom: 'Montagne de Reims', xPct: 63, yPct: 42, active: false },
    { id: 'zone-vosges-du-nord', nom: 'Vosges du Nord', xPct: 72, yPct: 30, active: false },
  ] as const;

  let { onSelectZone }: { onSelectZone: (zoneId: string) => void } = $props();
</script>

<section class="card">
  <h2>Carte (Grand Est)</h2>
  <p class="muted">
    Carte stylisée, non géographique — positions illustratives. Seule la Forêt d'Orient a des
    espèces sourcées pour l'instant.
  </p>
  <div class="map">
    {#each ZONES as z (z.id)}
      <button
        class="pin"
        class:disabled={!z.active}
        style={`left:${z.xPct}%; top:${z.yPct}%`}
        disabled={!z.active}
        onclick={() => onSelectZone(z.id)}
      >
        📍 {z.nom}{!z.active ? ' (bientôt)' : ''}
      </button>
    {/each}
  </div>
</section>

<style>
  .map {
    position: relative;
    height: 280px;
    border-radius: 12px;
    border: 1px solid var(--papier-fonce);
    background: linear-gradient(160deg, #cfe3d2 0%, #e7ddc0 100%);
  }
  .pin {
    position: absolute;
    transform: translate(-50%, -50%);
    background: var(--vert-foret);
    color: white;
    border-radius: 999px;
    padding: 6px 10px;
    font-size: 13px;
    white-space: nowrap;
  }
  .pin.disabled {
    background: var(--papier-fonce);
    color: var(--texte-doux);
    cursor: not-allowed;
  }
</style>
