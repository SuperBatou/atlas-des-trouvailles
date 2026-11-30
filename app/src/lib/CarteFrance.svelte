<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import 'leaflet/dist/leaflet.css';
  import Icon, { GAME_ICON_PATHS } from './Icon.svelte';
  import { activeZoneIds, collectiblesForZone, zones } from './content';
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
  ] as const;
  const ZONES = ZONE_PINS.map((z) => {
    const total = collectiblesForZone(z.id).length;
    const found = collectiblesForZone(z.id).filter((c) => game.claimed[c.id]).length;
    const active = activeZoneIds.has(z.id);
    const unlocked = game.isZoneUnlocked(z.id);
    const unlockCost = zoneUnlockCost(zones.findIndex((zz) => zz.id === z.id));
    return { ...z, active, unlocked, unlockCost, total, found };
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
</section>

<style>
  .map-container {
    height: 340px;
    border-radius: var(--radius-md);
    border: 1px solid var(--papier-fonce);
    overflow: hidden;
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
