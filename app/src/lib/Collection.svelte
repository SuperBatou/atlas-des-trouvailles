<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotCollectibles, collectibleById } from './content';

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

  const pendingItems = $derived(
    game.unplaced.map((id) => collectibleById.get(id)).filter((c) => c !== undefined)
  );

  let selectedId = $state<string | null>(null);
  let feedback = $state('');

  function selectItem(collectibleId: string) {
    selectedId = selectedId === collectibleId ? null : collectibleId;
    feedback = '';
  }

  function tryPlace(collectibleId: string, categorie: string) {
    const item = collectibleById.get(collectibleId);
    if (!item) return;
    if (item.categorie !== categorie) {
      feedback = `${item.nomAffiche} ne va pas dans ${CATEGORY_LABEL[categorie] ?? categorie}.`;
      return;
    }
    game.placeItem(collectibleId);
    feedback = `${item.nomAffiche} rangé dans ${CATEGORY_LABEL[categorie] ?? categorie} !`;
    if (selectedId === collectibleId) selectedId = null;
  }

  function onDragStart(e: DragEvent, collectibleId: string) {
    e.dataTransfer?.setData('text/plain', collectibleId);
  }

  function onDropOnCategory(e: DragEvent, categorie: string) {
    e.preventDefault();
    const collectibleId = e.dataTransfer?.getData('text/plain');
    if (collectibleId) tryPlace(collectibleId, categorie);
  }

  function onCategoryClick(categorie: string) {
    if (selectedId) tryPlace(selectedId, categorie);
  }
</script>

{#if pendingItems.length > 0}
  <section class="card">
    <h2>À ranger</h2>
    <p class="muted">
      Glisse chaque trouvaille vers son contenant, ou sélectionne-la puis clique sur le bon
      contenant.
    </p>
    <div class="grid">
      {#each pendingItems as item (item!.id)}
        <button
          class="card pending"
          class:selected={selectedId === item!.id}
          draggable="true"
          ondragstart={(e) => onDragStart(e, item!.id)}
          onclick={() => selectItem(item!.id)}
        >
          {item!.nomAffiche}
        </button>
      {/each}
    </div>
    {#if feedback}<p class="muted">{feedback}</p>{/if}
  </section>
{/if}

{#each Object.entries(byCategory) as [categorie, items]}
  <section
    class="card dropzone"
    role="group"
    aria-label={`${CATEGORY_LABEL[categorie] ?? categorie} — zone de dépôt`}
    ondragover={(e) => e.preventDefault()}
    ondrop={(e) => onDropOnCategory(e, categorie)}
  >
    <h2>{CATEGORY_LABEL[categorie] ?? categorie}</h2>
    {#if selectedId}
      <button onclick={() => onCategoryClick(categorie)}>Ranger ici</button>
    {/if}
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
      <p class="muted">Rien ici pour l'instant — dépose une trouvaille ou pars en expédition !</p>
    {/if}
  </section>
{/each}

<style>
  .pending {
    text-align: left;
    background: var(--ambre);
    color: #3a2a0a;
    cursor: grab;
  }
  .pending.selected {
    outline: 3px solid var(--terre-cuite);
  }
  .dropzone {
    cursor: pointer;
  }
</style>
