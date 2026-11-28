<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotCollectibles } from './content';

  const CATEGORY_LABEL: Record<string, string> = {
    feuille: 'Herbier',
    plume: 'Classeur à plumes',
    insecte: 'Boîte entomologique',
  };

  const byCategory = $derived.by(() => {
    const groups: Record<string, typeof pilotCollectibles> = {};
    for (const c of pilotCollectibles) {
      (groups[c.categorie] ??= []).push(c);
    }
    return groups;
  });
</script>

{#each Object.entries(byCategory) as [categorie, items]}
  <section class="card">
    <h2>{CATEGORY_LABEL[categorie] ?? categorie}</h2>
    <div class="grid">
      {#each items ?? [] as c (c.id)}
        {#if game.placements[c.id]}
          <div class="card">
            <strong>{c.nomAffiche}</strong>
            <p class="muted">Rangé le {new Date(game.placements[c.id].storedAt).toLocaleDateString('fr-FR')}</p>
            {#if (game.duplicates[c.id] ?? 0) > 0}
              <p>Doublons : {game.duplicates[c.id]}</p>
              <button onclick={() => game.sellDuplicate(c.id)}>Vendre un doublon</button>
              <button class="secondary" onclick={() => game.sellAllDuplicates(c.id)}>Tout vendre</button>
            {/if}
          </div>
        {/if}
      {/each}
    </div>
    {#if !(items ?? []).some((c) => game.placements[c.id])}
      <p class="muted">Rien ici pour l'instant — pars en expédition !</p>
    {/if}
  </section>
{/each}
