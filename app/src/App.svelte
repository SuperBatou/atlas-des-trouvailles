<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './lib/gameState.svelte';
  import Icon from './lib/Icon.svelte';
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

  let tab = $state<Tab>('zone');
  let selectedZoneId = $state<string | null>(null);

  onMount(() => {
    const interval = setInterval(() => game.tick(), 1000);
    return () => clearInterval(interval);
  });
</script>

<div class="topbar">
  <span class="wordmark">
    <Icon name="leaf" size={26} />
    L'Atlas des Trouvailles
  </span>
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
      <ExpeditionZone />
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
