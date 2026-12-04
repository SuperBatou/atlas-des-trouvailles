<script lang="ts">
  import { untrack } from 'svelte';
  import { game } from './gameState.svelte';
  import { pilotCollectibles, collectibleById, rareteOf } from './content';
  import { effectiveSellPrice } from './economy';
  import Icon from './Icon.svelte';
  import SpecimenCard from './SpecimenCard.svelte';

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
  const BIN_CLASS: Record<string, string> = {
    feuille: 'bin-herbier',
    plume: 'bin-classeur',
    insecte: 'bin-boite',
  };
  const PANEL_CLASS: Record<string, string> = {
    feuille: 'panel-herbier',
    plume: 'panel-classeur',
    insecte: 'panel-boite',
  };
  // Même liste que les rangements, pour que le plan de travail s'étende tout seul
  // le jour où une nouvelle catégorie de rangement est ajoutée.
  const CATEGORIES = ['feuille', 'plume', 'insecte'] as const;

  const byCategory = $derived.by(() => {
    const groups: Record<string, typeof pilotCollectibles> = {};
    for (const c of pilotCollectibles) {
      (groups[c.categorie] ??= []).push(c);
    }
    return groups;
  });

  // --- Plan de travail : vraies positions libres (x, y), pas une liste ----------
  const CARD_W = 112;
  const CARD_H = Math.round((CARD_W * 7) / 5);
  const CANVAS_H = 300; // taille fixe dès le départ, quel que soit le nombre de cartes
  const PAD = 10;

  let canvasEl = $state<HTMLDivElement | undefined>();
  let canvasWidth = $state(640);

  // Position d'affichage par exemplaire en vrac (uid). État purement visuel (pas
  // sauvegardé) : une nouvelle trouvaille apparaît à un endroit dispersé du plan de
  // travail, et le joueur peut ensuite la glisser où il veut, y compris en pile sur
  // une autre carte (z réaffecté à chaque prise en main).
  let positions = $state<Record<string, { x: number; y: number; z: number }>>({});
  let zTop = 1;

  function ensurePosition(uid: string) {
    if (positions[uid]) return;
    const maxX = Math.max(0, canvasWidth - CARD_W - PAD * 2);
    const maxY = CANVAS_H - CARD_H - PAD * 2;
    positions[uid] = {
      x: PAD + Math.random() * maxX,
      y: PAD + Math.random() * Math.max(0, maxY),
      z: zTop++,
    };
  }

  $effect(() => {
    const live = game.unplaced;
    untrack(() => {
      for (const entry of live) ensurePosition(entry.uid);
      const liveUids = new Set(live.map((e) => e.uid));
      for (const uid of Object.keys(positions)) {
        if (!liveUids.has(uid)) delete positions[uid];
      }
    });
  });

  // Recadre les cartes existantes si le plan de travail se rétrécit (rotation
  // d'écran, redimensionnement) : sinon une carte posée à droite sur un grand
  // écran resterait coincée hors champ sur un écran plus étroit.
  $effect(() => {
    const w = canvasWidth;
    untrack(() => {
      const maxX = Math.max(0, w - CARD_W - PAD * 2);
      for (const uid of Object.keys(positions)) {
        const pos = positions[uid];
        if (pos.x > maxX) positions[uid] = { ...pos, x: maxX };
      }
    });
  });

  let selectedUid = $state<string | null>(null);
  let draggingUid = $state<string | null>(null);
  let dragMoved = false;
  let dragStartPointer = { x: 0, y: 0 };
  let dragStartPos = { x: 0, y: 0 };
  let feedback = $state('');

  function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
  }

  function findEntry(uid: string) {
    return game.unplaced.find((f) => f.uid === uid);
  }

  // Un doublon (espèce déjà rangée ailleurs) ne peut plus être rangé une seconde
  // fois : seul le comptoir de vente l'accepte désormais, pour qu'un seul geste
  // (ranger) corresponde à un seul sens (ajouter une fiche à la collection).
  function tryPlace(uid: string, categorie: string) {
    const entry = findEntry(uid);
    const item = entry ? collectibleById.get(entry.collectibleId) : undefined;
    if (!entry || !item) return;
    if (game.placements[entry.collectibleId]) {
      feedback = `${item.nomAffiche} est déjà dans ta collection — c'est un doublon, vends-le au comptoir plutôt que de le ranger.`;
      return;
    }
    if (item.categorie !== categorie) {
      feedback = `${item.nomAffiche} ne va pas dans ${CATEGORY_LABEL[categorie] ?? categorie}.`;
      return;
    }
    game.placeItem(uid);
    feedback = `${item.nomAffiche} rangé dans ${CATEGORY_LABEL[categorie] ?? categorie} !`;
    if (selectedUid === uid) selectedUid = null;
  }

  // Confirmation "à la manière du jeu" plutôt qu'une popup navigateur (qui casse
  // l'ambiance et peut être bloquée par le navigateur hors geste utilisateur) :
  // le premier dépôt/clic affiche juste l'avertissement, le second (sur la même
  // carte) vaut confirmation.
  let pendingConfirmSellUid = $state<string | null>(null);

  // Vendre est toujours autorisé, y compris une espèce jamais rangée : le joueur
  // peut choisir délibérément de ne pas compléter une fiche pour l'argent tout de
  // suite. GAME_DESIGN.md interdit seulement l'accident, pas le choix — donc on ne
  // bloque qu'un seul cas : vendre la toute dernière copie qui existe nulle part
  // ailleurs (ni rangée, ni un autre exemplaire en vrac) demande une confirmation
  // explicite, puisque ce serait sinon perdu pour de bon tant qu'on n'en retrouve pas.
  function trySellToCounter(uid: string) {
    const entry = findEntry(uid);
    const item = entry ? collectibleById.get(entry.collectibleId) : undefined;
    if (!entry || !item) return;
    const alreadyPlaced = Boolean(game.placements[entry.collectibleId]);
    const otherCopiesElsewhere = game.unplaced.some(
      (f) => f.uid !== uid && f.collectibleId === entry.collectibleId
    );
    const isLastEverChance = !alreadyPlaced && !otherCopiesElsewhere;
    if (isLastEverChance && pendingConfirmSellUid !== uid) {
      pendingConfirmSellUid = uid;
      const prix = effectiveSellPrice(rareteOf(entry.collectibleId), game.upgrades.expertiseLevel);
      feedback = `${item.nomAffiche} n'est pas encore dans ta collection — la vendre (${prix} pièces) renonce à sa fiche pour l'instant. Redépose-la ici pour confirmer.`;
      return;
    }
    pendingConfirmSellUid = null;
    if (game.sellFromTray(uid)) {
      feedback = `${item.nomAffiche} vendu directement, sans passer par le rangement !`;
      if (selectedUid === uid) selectedUid = null;
    }
  }

  function handleDrop(uid: string, bin: string) {
    if (bin === 'comptoir') trySellToCounter(uid);
    else tryPlace(uid, bin);
  }

  // Validité du rangement ciblé, pour le retour visuel pendant le glisser (avant
  // même de lâcher) : vert si ça ira, rouge si ce sera refusé (mauvaise catégorie,
  // ou doublon qui ne peut être que vendu).
  function isValidTarget(uid: string, bin: string): boolean {
    const entry = findEntry(uid);
    const item = entry ? collectibleById.get(entry.collectibleId) : undefined;
    if (!entry || !item) return false;
    if (bin === 'comptoir') return true; // toujours vendable
    if (game.placements[entry.collectibleId]) return false; // doublon : pas rangeable
    return item.categorie === bin;
  }

  let hoverBin = $state<string | null>(null);
  let hoverValid = $state(false);

  // Glisser-déposer au pointeur, avec des écouteurs sur window (pas de capture de
  // pointeur) : plus robuste d'un navigateur/appareil à l'autre qu'une capture sur
  // l'élément lui-même, qui s'est révélée peu fiable en usage réel.
  function onCardPointerDown(e: PointerEvent, uid: string) {
    e.preventDefault();
    draggingUid = uid;
    dragMoved = false;
    dragStartPointer = { x: e.clientX, y: e.clientY };
    const pos = positions[uid];
    dragStartPos = { x: pos.x, y: pos.y };
    positions[uid] = { ...pos, z: zTop++ };
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerCancel);
  }

  function onWindowPointerMove(e: PointerEvent) {
    if (!draggingUid) return;
    const dx = e.clientX - dragStartPointer.x;
    const dy = e.clientY - dragStartPointer.y;
    if (!dragMoved && Math.hypot(dx, dy) < 4) return;
    dragMoved = true;
    const maxX = Math.max(0, canvasWidth - CARD_W);
    const current = positions[draggingUid];
    positions[draggingUid] = {
      ...current,
      x: clamp(dragStartPos.x + dx, 0, maxX),
      y: dragStartPos.y + dy, // verticalement libre : peut glisser hors du plan vers les rangements
    };
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const bin = el?.closest<HTMLElement>('[data-bin]')?.dataset.bin ?? null;
    hoverBin = bin;
    hoverValid = bin ? isValidTarget(draggingUid, bin) : false;
  }

  function endDrag() {
    window.removeEventListener('pointermove', onWindowPointerMove);
    window.removeEventListener('pointerup', onWindowPointerUp);
    window.removeEventListener('pointercancel', onWindowPointerCancel);
    hoverBin = null;
  }

  function onWindowPointerUp(e: PointerEvent) {
    if (!draggingUid) return;
    const uid = draggingUid;
    const moved = dragMoved;
    draggingUid = null;
    dragMoved = false;
    endDrag();
    if (!moved) {
      selectedUid = selectedUid === uid ? null : uid;
      feedback = '';
      return;
    }
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const binEl = el?.closest<HTMLElement>('[data-bin]');
    if (binEl?.dataset.bin) {
      handleDrop(uid, binEl.dataset.bin);
    } else {
      // Lâchée hors d'un rangement : reste à l'endroit déposé, pile comprise.
      const maxY = Math.max(0, CANVAS_H - CARD_H);
      const pos = positions[uid];
      positions[uid] = { ...pos, y: clamp(pos.y, 0, maxY) };
    }
  }

  // Le navigateur peut annuler la séquence de pointeur en cours (ex. un
  // <img> qui déclenche malgré tout son propre glisser-déposer natif) :
  // sans ce filet, la carte resterait coincée en position "en cours de
  // glissement" indéfiniment. On range juste la carte dans le plan de
  // travail plutôt que de perdre sa position.
  function onWindowPointerCancel() {
    if (!draggingUid) return;
    const uid = draggingUid;
    draggingUid = null;
    dragMoved = false;
    endDrag();
    const maxY = Math.max(0, CANVAS_H - CARD_H);
    const pos = positions[uid];
    if (pos) positions[uid] = { ...pos, y: clamp(pos.y, 0, maxY) };
  }

  function onBinClick(categorie: string) {
    if (selectedUid) tryPlace(selectedUid, categorie);
  }

  function onCounterClick() {
    if (selectedUid) trySellToCounter(selectedUid);
  }

  function onCardKeydown(e: KeyboardEvent, uid: string) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectedUid = selectedUid === uid ? null : uid;
      feedback = '';
    }
  }
</script>

<section class="workbench">
  <h2><Icon name="sparkle" /> Plan de travail</h2>
  <p class="muted">
    Glisse chaque trouvaille où tu veux, empile-la, ou dépose-la sur un rangement (ou le
    comptoir pour la vendre direct) — ou sélectionne-la puis clique sur la bonne case.
  </p>

  <div class="canvas" bind:this={canvasEl} bind:clientWidth={canvasWidth} style={`height:${CANVAS_H}px`}>
    {#each game.unplaced as entry (entry.uid)}
      {@const pos = positions[entry.uid]}
      {#if pos}
        <div
          class="loose-card"
          class:selected={selectedUid === entry.uid}
          class:dragging={draggingUid === entry.uid}
          class:pending-sell={pendingConfirmSellUid === entry.uid}
          class:drop-ready={draggingUid === entry.uid && hoverBin !== null && hoverValid}
          class:drop-rejected={draggingUid === entry.uid && hoverBin !== null && !hoverValid}
          style={`left:${pos.x}px; top:${pos.y}px; z-index:${pos.z}; width:${CARD_W}px;`}
          role="button"
          tabindex="0"
          aria-label={`${collectibleById.get(entry.collectibleId)?.nomAffiche} — sélectionner ou glisser`}
          onpointerdown={(e) => onCardPointerDown(e, entry.uid)}
          onkeydown={(e) => onCardKeydown(e, entry.uid)}
        >
          <SpecimenCard collectibleId={entry.collectibleId} state="claimed" size="sm" flippable={false} />
        </div>
      {/if}
    {/each}
    {#if game.unplaced.length === 0}
      <p class="empty-hint muted">Rien en vrac — pars en expédition ou tente une recherche manuelle !</p>
    {/if}
  </div>

  {#if feedback}<p class="feedback">{feedback}</p>{/if}

  <div class="bins-row">
    {#each CATEGORIES as categorie}
      <button
        class={`bin ${BIN_CLASS[categorie]}`}
        class:armed={hoverBin === categorie && hoverValid}
        class:rejected={hoverBin === categorie && !hoverValid}
        data-bin={categorie}
        onclick={() => onBinClick(categorie)}
        aria-label={`Ranger dans : ${CATEGORY_LABEL[categorie]}`}
      >
        <span class="bin-face">
          <Icon name={CATEGORY_ICON[categorie]} size={30} />
        </span>
        <span class="bin-plaque">{CATEGORY_LABEL[categorie]}</span>
      </button>
    {/each}
    <button
      class="bin bin-comptoir"
      class:armed={hoverBin === 'comptoir' && hoverValid}
      data-bin="comptoir"
      onclick={onCounterClick}
      aria-label="Vendre au comptoir"
    >
      <span class="bin-face">
        <Icon name="coin" size={30} />
      </span>
      <span class="bin-plaque">Comptoir</span>
    </button>
  </div>
</section>

{#each CATEGORIES as categorie}
  {@const items = byCategory[categorie] ?? []}
  <section class={`card storage-panel ${PANEL_CLASS[categorie]}`}>
    <h2><Icon name={CATEGORY_ICON[categorie]} /> {CATEGORY_LABEL[categorie]}</h2>
    <div class="grid">
      {#each items as c (c.id)}
        {#if game.placements[c.id]}
          <div class="specimen">
            <SpecimenCard collectibleId={c.id} state="placed" duplicates={game.duplicates[c.id] ?? 0} />
            <p class="muted placed-date">
              Rangé le {new Date(game.placements[c.id].storedAt).toLocaleDateString('fr-FR')}
            </p>
            {#if (game.duplicates[c.id] ?? 0) > 0}
              <div class="row-wrap">
                <button onclick={() => game.sellDuplicate(c.id)}>Vendre</button>
                <button class="secondary" onclick={() => game.sellAllDuplicates(c.id)}>Tout vendre</button>
              </div>
            {/if}
          </div>
        {/if}
      {/each}
    </div>
    {#if !items.some((c) => game.placements[c.id])}
      <p class="muted">Rien ici pour l'instant — range une trouvaille depuis le plan de travail !</p>
    {/if}
  </section>
{/each}

<style>
  .workbench {
    background: var(--papier-carte);
    border: 3px solid var(--texte);
    border-radius: var(--radius-lg);
    box-shadow: 6px 6px 0 rgba(42, 36, 28, 0.18);
    padding: 20px;
    margin-bottom: 20px;
  }

  .canvas {
    position: relative;
    margin: 14px 0;
    border-radius: var(--radius-md);
    background:
      repeating-linear-gradient(90deg, rgba(90, 65, 40, 0.08) 0 2px, transparent 2px 40px),
      repeating-linear-gradient(0deg, rgba(90, 65, 40, 0.08) 0 2px, transparent 2px 40px),
      #e3d2a8;
    border: 3px dashed rgba(90, 65, 40, 0.4);
    /* visible, pas hidden : une carte glissée vers les rangements en dessous ne
       doit jamais être tronquée au bord du plan de travail pendant le geste. */
    overflow: visible;
    touch-action: none;
  }

  .empty-hint {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 20px;
  }

  .loose-card {
    position: absolute;
    cursor: grab;
    touch-action: none;
    user-select: none;
    -webkit-user-drag: none;
    filter: drop-shadow(3px 4px 0 rgba(42, 36, 28, 0.35));
  }
  /* L'illustration à l'intérieur de la carte est une <img>, nativement
     glissable par le navigateur : sans ceci, attraper la carte pile sur l'image
     déclenche EN PLUS le glisser-déposer natif du navigateur (fantôme translucide
     dupliqué, séquence de pointeur annulée en plein milieu, carte "perdue" sous
     le reste de l'interface). On neutralise ce comportement natif pour de bon. */
  .loose-card :global(img) {
    -webkit-user-drag: none;
    user-drag: none;
    pointer-events: none;
  }
  .loose-card.dragging {
    z-index: 9999 !important;
    /* La carte suit le pointeur, donc elle se trouve TOUJOURS exactement sous lui :
       sans ceci, document.elementFromPoint() pendant le glisser (survol des bacs,
       détection de dépose) retombait systématiquement sur la carte elle-même au
       lieu du bac réellement en dessous — c'était le vrai bug du glisser-déposer,
       invisible dans les tests précédents (qui ne faisaient pas vraiment survoler
       la carte par-dessus la cible avant de lâcher). */
    pointer-events: none;
  }
  .loose-card:nth-child(3n + 1) {
    rotate: -4deg;
  }
  .loose-card:nth-child(3n + 2) {
    rotate: 3deg;
  }
  .loose-card:nth-child(3n) {
    rotate: -1deg;
  }
  .loose-card:hover {
    rotate: 0deg;
  }
  .loose-card.dragging {
    cursor: grabbing;
    rotate: 0deg;
    filter: drop-shadow(6px 10px 0 rgba(42, 36, 28, 0.4));
    transition: none;
  }
  .loose-card.selected {
    outline: 4px solid var(--terre-cuite);
    outline-offset: 3px;
    border-radius: var(--radius-md);
    rotate: 0deg;
  }
  .loose-card.pending-sell {
    outline: 4px solid var(--bleu-dark);
    outline-offset: 3px;
    border-radius: var(--radius-md);
    rotate: 0deg;
    animation: pending-sell-pulse 0.9s ease-in-out infinite;
  }
  @keyframes pending-sell-pulse {
    0%,
    100% {
      outline-offset: 3px;
    }
    50% {
      outline-offset: 6px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .loose-card.pending-sell {
      animation: none;
    }
  }
  .loose-card.drop-ready {
    filter: drop-shadow(0 0 0 4px var(--vert-tendre)) drop-shadow(6px 10px 0 rgba(42, 36, 28, 0.4));
  }
  .loose-card.drop-rejected {
    filter: drop-shadow(0 0 0 4px var(--terre-cuite)) drop-shadow(6px 10px 0 rgba(42, 36, 28, 0.4));
  }
  .loose-card:not(.dragging) {
    transition: rotate 0.15s ease, outline-offset 0.15s ease;
  }

  .feedback {
    font-family: var(--police-accent);
    font-size: 1.15rem;
    color: var(--terre-cuite-dark);
    margin: 4px 0 0;
  }

  .bins-row {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    justify-content: center;
    margin-top: 16px;
  }

  .bin {
    all: unset;
    box-sizing: border-box;
    position: relative;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 0;
    width: 110px;
    height: 136px;
    padding: 10px 6px 8px;
    font: 800 0.74rem var(--police-corps);
    text-align: center;
    color: var(--texte-sur-fonce);
    transition: transform 0.1s ease;
    overflow: visible;
  }
  /* Fond/bordure/ombre portés par des variables et réaffirmés à chaque état (hover,
     focus, active) : le <button> global de app.css cible aussi ces mêmes états et
     gagnerait sinon la cascade (fond vert quasi noir qui dépasse aux coins). Ombre
     "dure" décalée façon jeu plutôt qu'un dégradé, pour un rendu objet, pas web. */
  .bin,
  .bin:hover,
  .bin:focus-visible,
  .bin:active {
    background: var(--bin-bg, var(--texte));
    border: 3px solid var(--bin-border, var(--texte));
    box-shadow: 4px 4px 0 var(--bin-shadow, rgba(42, 36, 28, 0.4));
  }
  .bin:hover,
  .bin:focus-visible {
    transform: translate(-2px, -2px);
    box-shadow: 6px 6px 0 var(--bin-shadow, rgba(42, 36, 28, 0.4));
  }
  .bin:active {
    transform: translate(1px, 1px);
    box-shadow: 2px 2px 0 var(--bin-shadow, rgba(42, 36, 28, 0.4));
  }

  /* Retour visuel pendant le glisser, avant même de lâcher : le rangement visé
     grossit et s'illumine (vert) si la dépose sera acceptée, ou vire au rouge si
     elle sera refusée (mauvaise catégorie ou doublon). */
  .bin.armed {
    transform: translate(-3px, -3px) scale(1.1);
    box-shadow: 7px 7px 0 var(--bin-shadow, rgba(42, 36, 28, 0.4)), 0 0 0 4px var(--vert-tendre);
  }
  .bin.rejected {
    transform: scale(0.97);
    box-shadow: 2px 2px 0 var(--bin-shadow, rgba(42, 36, 28, 0.4)), 0 0 0 4px var(--terre-cuite);
    opacity: 0.6;
  }

  /* L'icône flotte dans la zone "couverture/vitre/façade" de l'objet, au-dessus de
     la plaque de nom, plutôt que centrée dans un bloc de couleur uni. */
  .bin-face {
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 0;
  }

  .bin-plaque {
    flex: 0 0 auto;
    width: 100%;
    background: rgba(0, 0, 0, 0.22);
    border-radius: var(--radius-sm);
    padding: 3px 4px;
    line-height: 1.15;
  }

  /* --- Herbier : livre relié debout, tranche foncée à gauche, pages visibles
     sur la tranche de droite. --- */
  .bin-herbier {
    --bin-bg: var(--vert-tendre-dark);
    --bin-border: var(--vert-foret-dark);
    --bin-shadow: var(--vert-foret-dark);
    border-left-width: 11px;
    border-radius: 3px 8px 8px 3px;
  }
  .bin-herbier::after {
    content: '';
    position: absolute;
    top: 8px;
    bottom: 8px;
    right: 7px;
    width: 6px;
    background: repeating-linear-gradient(
      0deg,
      var(--papier-blanc) 0 3px,
      var(--papier-carte) 3px 5px
    );
    border-radius: 0 2px 2px 0;
    box-shadow: inset 1px 0 0 rgba(42, 36, 28, 0.25);
  }

  /* --- Classeur à plumes : onglet kraft qui dépasse en haut, comme un vrai
     classeur à levier, + liseré de dos. --- */
  .bin-classeur {
    --bin-bg: var(--ambre-dark);
    --bin-border: #7a5c1c;
    --bin-shadow: #7a5c1c;
  }
  .bin-classeur::before {
    content: '';
    position: absolute;
    top: -8px;
    left: 16px;
    width: 52px;
    height: 12px;
    background: var(--ambre);
    border: 3px solid #7a5c1c;
    border-bottom: none;
    border-radius: 5px 5px 0 0;
  }
  .bin-classeur::after {
    content: '';
    position: absolute;
    top: 6px;
    left: 0;
    right: 0;
    height: 44px;
    background-image: linear-gradient(90deg, rgba(0, 0, 0, 0.18) 0 3px, transparent 3px);
    background-size: 36px 100%;
    opacity: 0.8;
  }

  /* --- Boîte entomologique : cadre bois épais, vitre quadrillée, épingles aux
     coins (petits points), comme une vraie boîte à insectes. --- */
  .bin-boite {
    --bin-bg: var(--papier-blanc);
    --bin-border: var(--terre-cuite-dark);
    --bin-shadow: #6e331a;
    border-width: 5px;
    color: var(--texte);
    background-image:
      repeating-linear-gradient(0deg, rgba(42, 36, 28, 0.12) 0 1px, transparent 1px 18px),
      repeating-linear-gradient(90deg, rgba(42, 36, 28, 0.12) 0 1px, transparent 1px 18px);
  }
  .bin-boite::before {
    content: '';
    position: absolute;
    top: 10px;
    left: 10px;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--terre-cuite-dark);
    box-shadow: 86px 0 0 var(--terre-cuite-dark), 0 98px 0 var(--terre-cuite-dark),
      86px 98px 0 var(--terre-cuite-dark);
  }
  .bin-boite .bin-plaque {
    background: rgba(42, 36, 28, 0.78);
    color: white;
  }

  /* --- Comptoir de vente : plateau de comptoir qui déborde en haut, comme un
     petit guichet, pas un simple carré bleu. --- */
  .bin-comptoir {
    --bin-bg: var(--bleu-dark);
    --bin-border: #16303c;
    --bin-shadow: #16303c;
  }
  .bin-comptoir::before {
    content: '';
    position: absolute;
    top: -6px;
    left: -4px;
    right: -4px;
    height: 10px;
    background: var(--bleu);
    border: 3px solid #16303c;
    border-radius: 4px;
  }

  .storage-panel {
    position: relative;
    background: var(--papier-blanc);
    border-width: 3px;
  }

  /* Herbier : reliure visible sur le bord gauche, comme un vrai carnet pressé */
  .panel-herbier {
    border-left: 14px solid var(--vert-tendre-dark);
  }

  /* Classeur à plumes : onglet kraft qui dépasse en haut */
  .panel-classeur {
    border-color: var(--ambre-dark);
  }
  .panel-classeur::before {
    content: '';
    position: absolute;
    top: -3px;
    left: 20px;
    width: 90px;
    height: 12px;
    background: var(--ambre);
    border: 3px solid var(--ambre-dark);
    border-bottom: none;
    border-radius: 6px 6px 0 0;
  }

  /* Boîte entomologique : cadre bois épais + vitre quadrillée */
  .panel-boite {
    border-color: var(--terre-cuite-dark);
    border-width: 5px;
    background:
      repeating-linear-gradient(0deg, rgba(42, 36, 28, 0.08) 0 1px, transparent 1px 22px),
      repeating-linear-gradient(90deg, rgba(42, 36, 28, 0.08) 0 1px, transparent 1px 22px),
      var(--papier-blanc);
  }

  .grid {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
  }

  .specimen {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .placed-date {
    margin: 0;
    text-align: center;
    font-size: 0.72rem;
    background: var(--papier-fonce);
    color: var(--texte-doux);
    border-radius: 999px;
    padding: 2px 10px;
  }
</style>
