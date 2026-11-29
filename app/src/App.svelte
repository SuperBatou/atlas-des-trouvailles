<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './lib/gameState.svelte';
  import Icon from './lib/Icon.svelte';
  import Accueil from './lib/Accueil.svelte';
  import CarteFrance from './lib/CarteFrance.svelte';
  import ExpeditionZone from './lib/ExpeditionZone.svelte';
  import RechercheManuelle from './lib/RechercheManuelle.svelte';
  import Collection from './lib/Collection.svelte';
  import Encyclopedie from './lib/Encyclopedie.svelte';
  import Boutique from './lib/Boutique.svelte';
  import Parametres from './lib/Parametres.svelte';

  type Tab = 'zone' | 'recherche' | 'collection' | 'encyclopedie' | 'boutique' | 'parametres';
  const TABS: { id: Tab; label: string; icon: 'map' | 'search' | 'herbier' | 'book' | 'basket' | 'gear' }[] = [
    { id: 'zone', label: 'Carte', icon: 'map' },
    { id: 'recherche', label: 'Recherche', icon: 'search' },
    { id: 'collection', label: 'Collection', icon: 'herbier' },
    { id: 'encyclopedie', label: 'Encyclopédie', icon: 'book' },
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

{#if showHome}
  <Accueil onStart={startAdventure} />
{:else}
  <div class="topbar">
    <button class="wordmark" onclick={() => (showHome = true)} aria-label="Retour à l'accueil">
      <Icon name="leaf" size={26} />
      L'Atlas des Trouvailles
    </button>
    <span class="money-pill"><Icon name="coin" size={18} /> {game.money}</span>
  </div>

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
      {#if selectedZoneId}
        <button class="ghost" onclick={() => (selectedZoneId = null)}>
          <Icon name="arrow-left" size={16} /> Retour à la carte
        </button>
        <ExpeditionZone zoneId={selectedZoneId} />
      {:else}
        <CarteFrance onSelectZone={(id) => (selectedZoneId = id)} />
      {/if}
    {:else if tab === 'recherche'}
      <RechercheManuelle />
    {:else if tab === 'collection'}
      <Collection />
    {:else if tab === 'encyclopedie'}
      <Encyclopedie />
    {:else if tab === 'boutique'}
      <Boutique />
    {:else if tab === 'parametres'}
      <Parametres />
    {/if}
  </main>
{/if}

<style>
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
