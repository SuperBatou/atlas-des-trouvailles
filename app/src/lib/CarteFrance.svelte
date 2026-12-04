<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import 'leaflet/dist/leaflet.css';
  import Icon, { GAME_ICON_PATHS } from './Icon.svelte';
  import { activeZoneIds, collectiblesForZone, sourcesForZone, zoneById, zones } from './content';
  import { zoneUnlockCost } from './economy';
  import { game } from './gameState.svelte';

  // Coordonnées approximatives (siège ou centre de la commune du Parc), pas des
  // périmètres officiels vérifiés — voir data/AUDIT_SOURCES.md. "active" dérive de
  // data/real/occurrences.json (activeZoneIds) : une zone devient cliquable dès
  // qu'au moins une espèce y est réellement sourcée, sans toucher à ce fichier.
  const ZONE_PINS = [
    { id: 'zone-foret-orient', nom: "Forêt d'Orient", lat: 48.2739, lng: 4.3703 },
    { id: 'zone-montagne-de-reims', nom: 'Montagne de Reims', lat: 49.072, lng: 3.97 },
    { id: 'zone-vosges-du-nord', nom: 'Vosges du Nord', lat: 48.8606, lng: 7.32 },
    { id: 'zone-camargue', nom: 'Camargue', lat: 43.571474, lng: 4.563798 },
    { id: 'zone-baie-de-somme', nom: 'Baie de Somme', lat: 50.1, lng: 1.833333 },
    { id: 'zone-briere', nom: 'Brière', lat: 47.371944, lng: -2.214167 },
    { id: 'zone-volcans-auvergne', nom: "Volcans d'Auvergne", lat: 45.65, lng: 2.966667 },
    { id: 'zone-landes-de-gascogne', nom: 'Landes de Gascogne', lat: 44.489722, lng: -0.790556 },
    { id: 'zone-broceliande', nom: 'Brocéliande', lat: 48.019, lng: -2.169 },
    { id: 'zone-cevennes', nom: 'Cévennes', lat: 44.2, lng: 3.4 },
    { id: 'zone-calanques', nom: 'Calanques', lat: 43.209444, lng: 5.449167 },
    { id: 'zone-port-cros', nom: 'Port-Cros', lat: 43.004167, lng: 6.395278 },
    { id: 'zone-parc-national-de-forets', nom: 'Parc national de forêts', lat: 47.9, lng: 4.83 },
    { id: 'zone-vanoise', nom: 'Vanoise', lat: 45.3333, lng: 6.83333 },
    { id: 'zone-ecrins', nom: 'Écrins', lat: 44.855833, lng: 6.263611 },
    { id: 'zone-mercantour', nom: 'Mercantour', lat: 44.166667, lng: 7.083333 },
    { id: 'zone-pyrenees', nom: 'Pyrénées', lat: 42.8275, lng: -0.175833 },
  ] as const;
  const ZONES = ZONE_PINS.map((z) => {
    const total = collectiblesForZone(z.id).length;
    const found = collectiblesForZone(z.id).filter((c) => game.claimed[c.id]).length;
    const active = activeZoneIds.has(z.id);
    const unlocked = game.isZoneUnlocked(z.id);
    const unlockCost = zoneUnlockCost(zones.findIndex((zz) => zz.id === z.id));
    const zoneInfo = zoneById.get(z.id);
    return { ...z, active, unlocked, unlockCost, total, found, type: zoneInfo?.type, region: zoneInfo?.region };
  });

  let { onSelectZone }: { onSelectZone: (zoneId: string) => void } = $props();

  let mapContainer: HTMLDivElement;
  let map: import('leaflet').Map | undefined;

  function pinHtml(
    nom: string,
    active: boolean,
    unlocked: boolean,
    found: number,
    total: number,
    unlockCost: number
  ): string {
    const iconPath = GAME_ICON_PATHS.map;
    const locked = active && !unlocked;
    const complete = active && unlocked && total > 0 && found >= total;
    return `
      <div class="pin ${active ? '' : 'disabled'} ${locked ? 'locked' : ''} ${complete ? 'complete' : ''}">
        <svg viewBox="0 0 512 512" width="14" height="14" fill="currentColor"><path d="${iconPath}"/></svg>
        <span class="pin-text">
          <span class="pin-name">${nom}${active ? (locked ? ' <em>(verrouillée)</em>' : '') : ' <em>(bientôt)</em>'}</span>
          ${active && unlocked ? `<span class="pin-count">${found}/${total} découvertes</span>` : ''}
          ${locked ? `<span class="pin-count">${unlockCost} pièces pour débloquer</span>` : ''}
        </span>
      </div>
    `;
  }

  onMount(async () => {
    const L = (await import('leaflet')).default;

    map = L.map(mapContainer, {
      scrollWheelZoom: false,
      minZoom: 5,
      maxZoom: 13,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const bounds = L.latLngBounds(ZONES.map((z) => [z.lat, z.lng]));
    map.fitBounds(bounds, { padding: [60, 60] });

    for (const zone of ZONES) {
      const icon = L.divIcon({
        className: 'zone-pin-wrapper',
        html: pinHtml(zone.nom, zone.active, zone.unlocked, zone.found, zone.total, zone.unlockCost),
        iconAnchor: [6, 34],
      });
      const marker = L.marker([zone.lat, zone.lng], { icon }).addTo(map);
      if (zone.active) {
        marker.on('click', () => onSelectZone(zone.id));
      }
    }

    // La taille du conteneur peut changer après le premier rendu (onglets, police) ;
    // le fitBounds initial peut avoir calculé un zoom incorrect sur un conteneur pas
    // encore à sa taille finale, donc on le refait après invalidateSize.
    requestAnimationFrame(() => {
      map?.invalidateSize();
      map?.fitBounds(bounds, { padding: [60, 60] });
    });
  });

  onDestroy(() => {
    map?.remove();
  });
</script>

<section class="card">
  <div class="card-title-row">
    <h2><Icon name="map" /> Carte de France</h2>
  </div>
  <p class="muted">
    Carte réelle (OpenStreetMap) — repères approximatifs, périmètres officiels non encore
    vérifiés. Seules les zones en couleur ont des espèces réellement sourcées pour l'instant.
  </p>

  <div class="map-container" bind:this={mapContainer}></div>

  <ul class="zone-list">
    {#each ZONES as zone (zone.id)}
      <li>
        {#if zone.active}
          <button
            class="zone-row"
            class:zone-row-locked={!zone.unlocked}
            class:zone-row-complete={zone.unlocked && zone.total > 0 && zone.found >= zone.total}
            onclick={() => onSelectZone(zone.id)}
          >
            <Icon name="map" size={16} />
            <span class="zone-row-text">
              <span class="zone-row-name">{zone.nom}</span>
              <span class="zone-row-meta">
                {zone.type} — {zone.region}
                {#if zone.unlocked}
                  · {zone.found}/{zone.total} découvertes
                {:else}
                  · verrouillée, {zone.unlockCost} pièces
                {/if}
              </span>
            </span>
          </button>
        {:else}
          <div class="zone-row zone-row-disabled">
            <Icon name="map" size={16} />
            <span class="zone-row-text">
              <span class="zone-row-name">{zone.nom}</span>
              <span class="zone-row-meta">{zone.type} — {zone.region} · bientôt</span>
            </span>
          </div>
        {/if}
      </li>
    {/each}
  </ul>

  <details class="credits">
    <summary>Crédits et sources</summary>
    <p class="muted credits-intro">
      Fond de carte :
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer"
        >© contributeurs OpenStreetMap</a
      >
      · <a href="https://leafletjs.com/" target="_blank" rel="noreferrer">Leaflet</a>
    </p>
    {#each ZONES as zone (zone.id)}
      {@const sources = sourcesForZone(zone.id)}
      {#if sources.length > 0}
        <p class="credits-zone"><strong>{zone.nom}</strong></p>
        <ul class="credits-links">
          {#each sources as s (s.id)}
            <li><a href={s.url} target="_blank" rel="noreferrer">{s.nom}</a></li>
          {/each}
        </ul>
      {/if}
    {/each}
  </details>
</section>

<style>
  .map-container {
    height: clamp(420px, 70vh, 820px);
    border-radius: var(--radius-md);
    border: 1px solid var(--papier-fonce);
    overflow: hidden;
  }

  .zone-list {
    list-style: none;
    margin: 16px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .zone-row,
  .zone-row:hover,
  .zone-row:focus-visible,
  .zone-row:active {
    all: unset;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    box-sizing: border-box;
    padding: 10px 14px;
    border-radius: var(--radius-sm);
    background: var(--papier-blanc);
    border: 2px solid var(--vert-foret);
    color: var(--vert-foret);
    cursor: pointer;
  }
  .zone-row:hover,
  .zone-row:focus-visible {
    background: var(--papier-fonce);
  }

  .zone-row-locked {
    border-color: var(--terre-cuite);
    color: var(--terre-cuite-dark);
  }

  .zone-row-complete {
    border-color: var(--ambre-dark);
    color: var(--ambre-dark);
  }

  .zone-row-disabled {
    border-color: var(--papier-fonce);
    color: var(--texte-doux);
    cursor: not-allowed;
  }

  .zone-row-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .zone-row-name {
    font-weight: 700;
    color: var(--texte);
  }

  .zone-row-meta {
    font-size: 0.8rem;
    color: var(--texte-doux);
  }

  .credits {
    margin-top: 18px;
  }

  .credits summary {
    display: inline-block;
    cursor: pointer;
    color: var(--texte-doux);
    font-size: 0.8rem;
    text-decoration: underline;
  }

  .credits-intro {
    margin-top: 10px;
  }

  .credits-zone {
    margin: 10px 0 2px;
    font-size: 0.85rem;
  }

  .credits-links {
    margin: 0 0 4px;
    padding-left: 18px;
    font-size: 0.8rem;
  }

  .credits-links a {
    color: var(--texte-doux);
  }

  /* Leaflet applique par défaut .leaflet-div-icon (taille fixe 12x12, fond blanc,
     bordure) en plus de notre classe : on l'annule explicitement pour laisser le
     pin (largeur/hauteur libres) prendre toute la place. */
  :global(.zone-pin-wrapper) {
    background: transparent !important;
    border: none !important;
    width: auto !important;
    height: auto !important;
  }

  :global(.zone-pin-wrapper .pin) {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--vert-foret);
    color: white;
    border-radius: 14px;
    padding: 6px 12px 6px 9px;
    font: 600 12px var(--police-corps, sans-serif);
    white-space: nowrap;
    box-shadow: var(--shadow-md);
    cursor: pointer;
  }

  :global(.zone-pin-wrapper .pin.complete) {
    background: var(--ambre-dark);
  }

  :global(.zone-pin-wrapper .pin-text) {
    display: flex;
    flex-direction: column;
    line-height: 1.3;
  }

  :global(.zone-pin-wrapper .pin-count) {
    font-size: 10px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.8);
  }

  :global(.zone-pin-wrapper .pin::after) {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 2px;
    width: 9px;
    height: 9px;
    background: inherit;
    clip-path: polygon(0 0, 100% 0, 50% 100%);
  }

  :global(.zone-pin-wrapper .pin em) {
    font-style: normal;
    color: rgba(255, 255, 255, 0.65);
  }

  :global(.zone-pin-wrapper .pin.disabled) {
    background: var(--papier-fonce);
    color: var(--texte-doux);
    cursor: not-allowed;
  }

  :global(.zone-pin-wrapper .pin.locked) {
    background: var(--terre-cuite);
  }
</style>
