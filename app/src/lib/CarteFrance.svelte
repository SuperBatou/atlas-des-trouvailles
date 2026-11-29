<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import 'leaflet/dist/leaflet.css';
  import Icon, { GAME_ICON_PATHS } from './Icon.svelte';
  import { activeZoneIds } from './content';

  // Coordonnées approximatives (siège ou centre de la commune du Parc), pas des
  // périmètres officiels vérifiés — voir data/AUDIT_SOURCES.md. "active" dérive de
  // data/real/occurrences.json (activeZoneIds) : une zone devient cliquable dès
  // qu'au moins une espèce y est réellement sourcée, sans toucher à ce fichier.
  const ZONE_PINS = [
    { id: 'zone-foret-orient', nom: "Forêt d'Orient", lat: 48.2739, lng: 4.3703 },
    { id: 'zone-montagne-de-reims', nom: 'Montagne de Reims', lat: 49.072, lng: 3.97 },
    { id: 'zone-vosges-du-nord', nom: 'Vosges du Nord', lat: 48.8606, lng: 7.32 },
  ] as const;
  const ZONES = ZONE_PINS.map((z) => ({ ...z, active: activeZoneIds.has(z.id) }));

  let { onSelectZone }: { onSelectZone: (zoneId: string) => void } = $props();

  let mapContainer: HTMLDivElement;
  let map: import('leaflet').Map | undefined;

  function pinHtml(nom: string, active: boolean): string {
    const iconPath = GAME_ICON_PATHS.map;
    return `
      <div class="pin ${active ? '' : 'disabled'}">
        <svg viewBox="0 0 512 512" width="14" height="14" fill="currentColor"><path d="${iconPath}"/></svg>
        <span>${nom}${active ? '' : ' <em>(bientôt)</em>'}</span>
      </div>
    `;
  }

  onMount(async () => {
    const L = (await import('leaflet')).default;

    map = L.map(mapContainer, {
      scrollWheelZoom: false,
      minZoom: 6,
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
        html: pinHtml(zone.nom, zone.active),
        iconAnchor: [6, 34],
      });
      const marker = L.marker([zone.lat, zone.lng], { icon }).addTo(map);
      if (zone.active) {
        marker.on('click', () => onSelectZone(zone.id));
      }
    }

    // La taille du conteneur peut changer après le premier rendu (onglets, police).
    requestAnimationFrame(() => map?.invalidateSize());
  });

  onDestroy(() => {
    map?.remove();
  });
</script>

<section class="card">
  <div class="card-title-row">
    <h2><Icon name="map" /> Carte du Grand Est</h2>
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
    border-radius: 999px;
    padding: 6px 12px 6px 9px;
    font: 600 12px var(--police-corps, sans-serif);
    white-space: nowrap;
    box-shadow: var(--shadow-md);
    cursor: pointer;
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
</style>
