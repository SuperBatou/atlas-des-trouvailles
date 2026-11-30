<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './lib/gameState.svelte';
  import { auth } from './lib/auth.svelte';
  import { supabaseConfigured } from './lib/supabase';
  import Icon from './lib/Icon.svelte';
  import AuthGate from './lib/AuthGate.svelte';
  import Accueil from './lib/Accueil.svelte';
  import CarteFrance from './lib/CarteFrance.svelte';
  import ZoneChoice from './lib/ZoneChoice.svelte';
  import ExpeditionZone from './lib/ExpeditionZone.svelte';
  import RechercheManuelle from './lib/RechercheManuelle.svelte';
  import Collection from './lib/Collection.svelte';
  import Encyclopedie from './lib/Encyclopedie.svelte';
  import MiniJeux from './lib/MiniJeux.svelte';
  import Succes from './lib/Succes.svelte';
  import Boutique from './lib/Boutique.svelte';
  import Parametres from './lib/Parametres.svelte';
  import { zoneById } from './lib/content';

  type Tab = 'zone' | 'collection' | 'encyclopedie' | 'minijeux' | 'succes' | 'boutique' | 'parametres';
  const TABS: {
    id: Tab;
    label: string;
    icon: 'map' | 'herbier' | 'book' | 'dice' | 'flag' | 'basket' | 'gear';
  }[] = [
    { id: 'zone', label: 'Carte', icon: 'map' },
    { id: 'collection', label: 'Collection', icon: 'herbier' },
    { id: 'encyclopedie', label: 'Encyclopédie', icon: 'book' },
    { id: 'minijeux', label: 'Mini-jeux', icon: 'dice' },
    { id: 'succes', label: 'Succès', icon: 'flag' },
    { id: 'boutique', label: 'Boutique', icon: 'basket' },
    { id: 'parametres', label: 'Paramètres', icon: 'gear' },
  ];

  const SEEN_HOME_KEY = 'atlas-des-trouvailles-a-vu-accueil';
  let showHome = $state(true);
  try {
    showHome = localStorage.getItem(SEEN_HOME_KEY) !== 'oui';
  } catch {
    // stockage indisponible : on affiche l'accueil par défaut, sans bloquer
  }

  let tab = $state<Tab>('zone');
  let selectedZoneId = $state<string | null>(null);
  let zoneMode = $state<'expedition' | 'recherche' | null>(null);

  function selectZone(id: string) {
    selectedZoneId = id;
    zoneMode = null;
  }

  function backToMap() {
    selectedZoneId = null;
    zoneMode = null;
  }

  function goToExpedition(zoneId: string) {
    tab = 'zone';
    selectedZoneId = zoneId;
    zoneMode = 'expedition';
  }

  function startAdventure() {
    showHome = false;
    try {
      localStorage.setItem(SEEN_HOME_KEY, 'oui');
    } catch {
      // tant pis, l'accueil réapparaîtra au prochain chargement
    }
  }

  onMount(() => {
    const interval = setInterval(() => game.tick(), 1000);
    return () => clearInterval(interval);
  });
</script>

{#if supabaseConfigured && auth.status === 'loading'}
  <div class="auth-loading" aria-live="polite">Chargement du carnet de terrain…</div>
{:else if supabaseConfigured && auth.status === 'signed-out'}
  <AuthGate />
{:else if showHome}
  <Accueil onStart={startAdventure} />
{:else}
  <div class="topbar">
    <button class="wordmark" onclick={() => (showHome = true)} aria-label="Retour à l'accueil">
      <Icon name="leaf" size={26} />
      L'Atlas des Trouvailles
    </button>
    <div class="topbar-right">
      {#if supabaseConfigured && auth.pseudo}
        <span class="pseudo-pill"><Icon name="binoculars" size={15} /> {auth.pseudo}</span>
      {/if}
      <span class="money-pill"><Icon name="coin" size={18} /> {game.money}</span>
      {#if supabaseConfigured}
        <button class="ghost logout" onclick={() => auth.signOut()} aria-label="Se déconnecter">
          <Icon name="lock" size={15} />
        </button>
      {/if}
    </div>
  </div>

  {#if game.expeditions.length > 0}
    <div class="exped-gauges" aria-label="Expéditions en cours">
      <span class="exped-label">Expéditions</span>
      {#each game.expeditions as exp (exp.id)}
        {@const ready = game.isExpeditionReady(exp)}
        <button
          class="exped-gauge"
          class:ready
          onclick={() => exp.zoneId && goToExpedition(exp.zoneId)}
        >
          <Icon name={ready ? 'sparkle' : 'binoculars'} size={15} />
          <span class="exped-text">
            <span class="exped-zone">{zoneById.get(exp.zoneId ?? '')?.nom ?? 'Zone'}</span>
            {#if ready}
              <span class="exped-ready">Prête, cliquer !</span>
            {:else}
              {@const pct = Math.min(100, 100 - (game.expeditionRemainingMs(exp) / exp.durationMs) * 100)}
              <span class="exped-bar"><span class="exped-fill" style="width:{pct}%"></span></span>
            {/if}
          </span>
        </button>
      {/each}
    </div>
  {/if}

  <nav class="tabs" aria-label="Navigation principale">
    {#each TABS as t (t.id)}
      <button class:active={tab === t.id} onclick={() => (tab = t.id)}>
        <Icon name={t.icon} size={17} />
        {t.label}
      </button>
    {/each}
  </nav>

  <main>
    {#if tab === 'zone'}
      {#if !selectedZoneId}
        <CarteFrance onSelectZone={selectZone} />
      {:else if !zoneMode}
        {#key selectedZoneId}
          <ZoneChoice
            zoneId={selectedZoneId}
            onChooseExpedition={() => (zoneMode = 'expedition')}
            onChooseRecherche={() => (zoneMode = 'recherche')}
            onBack={backToMap}
          />
        {/key}
      {:else}
        <div class="zone-subnav">
          <button class="ghost" onclick={backToMap}>
            <Icon name="arrow-left" size={16} /> Carte
          </button>
          <div class="mode-toggle">
            <button
              class:active={zoneMode === 'expedition'}
              onclick={() => (zoneMode = 'expedition')}
            >
              <Icon name="binoculars" size={15} /> Expédition
            </button>
            <button
              class:active={zoneMode === 'recherche'}
              onclick={() => (zoneMode = 'recherche')}
            >
              <Icon name="search" size={15} /> Fouille à la main
            </button>
          </div>
        </div>
        {#key selectedZoneId}
          {#if zoneMode === 'expedition'}
            <ExpeditionZone zoneId={selectedZoneId} />
          {:else}
            <RechercheManuelle zoneId={selectedZoneId} />
          {/if}
        {/key}
      {/if}
    {:else if tab === 'collection'}
      <Collection />
    {:else if tab === 'encyclopedie'}
      <Encyclopedie />
    {:else if tab === 'minijeux'}
      <MiniJeux />
    {:else if tab === 'succes'}
      <Succes />
    {:else if tab === 'boutique'}
      <Boutique />
    {:else if tab === 'parametres'}
      <Parametres />
    {/if}
  </main>
{/if}

<style>
  .auth-loading {
    min-height: 100svh;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--texte-doux);
    font-family: var(--police-accent);
    font-size: 1.3rem;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .pseudo-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(0, 0, 0, 0.18);
    border: 1px solid rgba(255, 255, 255, 0.25);
    padding: 6px 14px;
    border-radius: 999px;
    font-weight: 700;
    color: var(--texte-sur-fonce);
    white-space: nowrap;
  }

  .logout {
    color: var(--texte-sur-fonce);
    padding: 8px;
  }

  .logout:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.12);
  }

  .exped-gauges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 0 14px 10px;
  }

  .exped-label {
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--texte-doux);
  }

  .exped-gauge,
  .exped-gauge:hover,
  .exped-gauge:focus-visible,
  .exped-gauge:active {
    all: unset;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    background: var(--papier-blanc);
    border: 2px solid var(--bleu-dark);
    border-radius: 10px;
    padding: 6px 10px;
    color: var(--bleu-dark);
    box-shadow: 3px 3px 0 var(--bleu-dark);
    box-sizing: border-box;
  }
  .exped-gauge:hover,
  .exped-gauge:focus-visible {
    transform: translate(-1px, -1px);
    box-shadow: 4px 4px 0 var(--bleu-dark);
  }
  .exped-gauge:active {
    transform: translate(1px, 1px);
    box-shadow: 1px 1px 0 var(--bleu-dark);
  }
  .exped-gauge.ready,
  .exped-gauge.ready:hover,
  .exped-gauge.ready:focus-visible,
  .exped-gauge.ready:active {
    border-color: var(--ambre-dark);
    box-shadow: 3px 3px 0 var(--ambre-dark);
    color: var(--ambre-dark);
  }
  .exped-gauge.ready:hover,
  .exped-gauge.ready:focus-visible {
    box-shadow: 4px 4px 0 var(--ambre-dark);
  }
  .exped-gauge.ready:active {
    box-shadow: 1px 1px 0 var(--ambre-dark);
  }
  .exped-gauge.ready {
    animation: exped-ready-pulse 1.6s ease-in-out infinite;
  }
  @keyframes exped-ready-pulse {
    0%, 100% { box-shadow: 3px 3px 0 var(--ambre-dark); }
    50% { box-shadow: 3px 3px 0 var(--ambre-dark), 0 0 0 3px rgba(217, 164, 65, 0.35); }
  }

  .exped-ready {
    font-size: 0.72rem;
    font-weight: 800;
    color: var(--ambre-dark);
  }

  .exped-text {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 92px;
  }
  .exped-zone {
    font-size: 0.72rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .exped-bar {
    display: block;
    width: 100%;
    height: 6px;
    border-radius: 4px;
    background: var(--papier-fonce);
    overflow: hidden;
  }
  .exped-fill {
    display: block;
    height: 100%;
    background: var(--bleu);
  }
  .exped-gauge.ready .exped-fill {
    background: var(--ambre);
  }

  .zone-subnav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }

  .mode-toggle {
    display: flex;
    gap: 6px;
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

  .wordmark {
    background: transparent;
    box-shadow: none;
    padding: 0;
    border-radius: 0;
  }
  .wordmark:hover {
    background: transparent;
    transform: none;
    box-shadow: none;
    opacity: 0.85;
  }
</style>
