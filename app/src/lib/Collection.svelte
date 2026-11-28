<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotCollectibles, collectibleById } from './content';
  import Icon from './Icon.svelte';

  const CATEGORY_LABEL: Record<string, string> = {
    feuille: 'Herbier',
    plume: 'Classeur à plumes',
    insecte: 'Boîte entomologique',
  };
  const CATEGORY_ICON: Record<string, 'herbier' | 'folder' | 'box'> = {
    feuille: 'herbier',
    plume: 'folder',
    insecte: 'box',
  };
  const ITEM_ICON: Record<string, 'leaf' | 'feather' | 'bug'> = {
    feuille: 'leaf',
    plume: 'feather',
    insecte: 'bug',
  };
  const CONTAINER_CLASS: Record<string, string> = {
    feuille: 'container-herbier',
    plume: 'container-classeur',
    insecte: 'container-boite',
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
  <section class="card tray">
    <h2><Icon name="sparkle" /> À ranger</h2>
    <p class="muted">
      Glisse chaque trouvaille vers son contenant, ou sélectionne-la puis clique sur le bon
      contenant.
    </p>
    <div class="grid">
      {#each pendingItems as item (item!.id)}
        <button
          class="pending-item"
          class:selected={selectedId === item!.id}
          draggable="true"
          ondragstart={(e) => onDragStart(e, item!.id)}
          onclick={() => selectItem(item!.id)}
        >
          <Icon name={ITEM_ICON[item!.categorie]} size={18} />
          {item!.nomAffiche}
        </button>
      {/each}
    </div>
    {#if feedback}<p class="feedback">{feedback}</p>{/if}
  </section>
{/if}

{#each Object.entries(byCategory) as [categorie, items]}
  <section
    class={`card container ${CONTAINER_CLASS[categorie] ?? ''}`}
    role="group"
    aria-label={`${CATEGORY_LABEL[categorie] ?? categorie} — zone de dépôt`}
    ondragover={(e) => e.preventDefault()}
    ondrop={(e) => onDropOnCategory(e, categorie)}
  >
    <div class="card-title-row">
      <h2><Icon name={CATEGORY_ICON[categorie] ?? 'box'} /> {CATEGORY_LABEL[categorie] ?? categorie}</h2>
      {#if selectedId}
        <button class="terre-cuite" onclick={() => onCategoryClick(categorie)}>Ranger ici</button>
      {/if}
    </div>
    <div class="grid">
      {#each items ?? [] as c (c.id)}
        {#if game.placements[c.id]}
          <div class="specimen">
            <span class="specimen-icon"><Icon name={ITEM_ICON[c.categorie]} size={20} /></span>
            <strong>{c.nomAffiche}</strong>
            <p class="muted">Rangé le {new Date(game.placements[c.id].storedAt).toLocaleDateString('fr-FR')}</p>
            {#if (game.duplicates[c.id] ?? 0) > 0}
              <p class="dup-count">Doublons : {game.duplicates[c.id]}</p>
              <div class="row-wrap">
                <button onclick={() => game.sellDuplicate(c.id)}>Vendre</button>
                <button class="secondary" onclick={() => game.sellAllDuplicates(c.id)}>Tout vendre</button>
              </div>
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
  .tray {
    background: linear-gradient(175deg, #fdf6e6, var(--papier-blanc));
    border-color: var(--ambre);
  }

  .pending-item {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    text-align: left;
    background: var(--ambre);
    color: #3a2a0a;
    cursor: grab;
  }
  .pending-item:hover:not(:disabled) {
    background: var(--ambre-dark);
  }
  .pending-item.selected {
    outline: 3px solid var(--terre-cuite);
    outline-offset: 2px;
  }

  .feedback {
    font-family: var(--police-accent);
    font-size: 1.1rem;
    color: var(--terre-cuite-dark);
    margin-top: 8px;
  }

  .container {
    position: relative;
  }

  /* Herbier : papier pressé, veines de feuille discrètes */
  .container-herbier {
    background:
      repeating-linear-gradient(100deg, rgba(122, 156, 94, 0.06) 0 2px, transparent 2px 26px),
      linear-gradient(175deg, #fbf7e9, var(--papier-blanc));
  }

  /* Classeur à plumes : look chemise/dossier kraft */
  .container-classeur {
    background: linear-gradient(175deg, #f3e6cb, var(--papier-blanc));
  }
  .container-classeur::before {
    content: '';
    position: absolute;
    top: -1px;
    left: 20px;
    width: 90px;
    height: 10px;
    background: inherit;
    border: 1px solid var(--papier-fonce);
    border-bottom: none;
    border-radius: 6px 6px 0 0;
  }

  /* Boîte entomologique : cadre bois + vitre quadrillée */
  .container-boite {
    background:
      repeating-linear-gradient(0deg, rgba(42, 36, 28, 0.05) 0 1px, transparent 1px 34px),
      repeating-linear-gradient(90deg, rgba(42, 36, 28, 0.05) 0 1px, transparent 1px 34px),
      linear-gradient(175deg, #efe6d4, var(--papier-blanc));
    border-color: var(--terre-cuite);
    border-width: 2px;
  }

  .specimen {
    background: var(--papier-blanc);
    border: 1px solid var(--papier-fonce);
    border-radius: var(--radius-sm);
    padding: 12px;
  }
  .specimen-icon {
    display: inline-flex;
    width: 32px;
    height: 32px;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--papier-carte);
    color: var(--vert-foret);
    margin-bottom: 6px;
  }
  .dup-count {
    font-weight: 700;
    color: var(--terre-cuite-dark);
  }
</style>
