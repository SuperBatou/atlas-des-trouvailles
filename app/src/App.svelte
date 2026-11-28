<script lang="ts">
  import { onMount } from 'svelte';
  import { game } from './lib/gameState.svelte';
  import CarteFrance from './lib/CarteFrance.svelte';
  import ExpeditionZone from './lib/ExpeditionZone.svelte';
  import RechercheManuelle from './lib/RechercheManuelle.svelte';
  import Collection from './lib/Collection.svelte';
  import Encyclopedie from './lib/Encyclopedie.svelte';
  import Boutique from './lib/Boutique.svelte';
  import Parametres from './lib/Parametres.svelte';

  type Tab = 'zone' | 'recherche' | 'collection' | 'encyclopedie' | 'boutique' | 'parametres';
  let tab = $state<Tab>('zone');
  let selectedZoneId = $state<string | null>(null);

  onMount(() => {
    const interval = setInterval(() => game.tick(), 1000);
    return () => clearInterval(interval);
  });
</script>

<div class="topbar">
  <strong>L'Atlas des Trouvailles</strong>
  <span class="money">{game.money} 🪙</span>
</div>

<nav class="tabs">
  <button class:active={tab === 'zone'} onclick={() => (tab = 'zone')}>Carte</button>
  <button class:active={tab === 'recherche'} onclick={() => (tab = 'recherche')}>Recherche</button>
  <button class:active={tab === 'collection'} onclick={() => (tab = 'collection')}>Collection</button>
  <button class:active={tab === 'encyclopedie'} onclick={() => (tab = 'encyclopedie')}>Encyclopédie</button>
  <button class:active={tab === 'boutique'} onclick={() => (tab = 'boutique')}>Boutique</button>
  <button class:active={tab === 'parametres'} onclick={() => (tab = 'parametres')}>Paramètres</button>
</nav>

<main>
  {#if tab === 'zone'}
    {#if selectedZoneId}
      <button class="secondary" onclick={() => (selectedZoneId = null)}>← Retour à la carte</button>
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
