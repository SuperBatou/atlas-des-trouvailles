<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotZone, pilotCollectibles, taxonById, sourceById, occurrenceByTaxonAndZone } from './content';
  import Icon from './Icon.svelte';

  const CATEGORY_ICON = { feuille: 'leaf', plume: 'feather', insecte: 'bug' } as const;
</script>

<section class="card">
  <h2><Icon name="book" /> Encyclopédie</h2>
  <p class="muted">Fiches débloquées à mesure que tu ranges tes trouvailles.</p>
</section>

<section class="grid">
  {#each pilotCollectibles as c (c.id)}
    {@const taxon = taxonById.get(c.taxonId)}
    {@const occurrence = taxon ? occurrenceByTaxonAndZone.get(`${taxon.id}:${pilotZone.id}`) : undefined}
    {@const source = occurrence ? sourceById.get(occurrence.sourceId) : undefined}
    <article class="fiche card" class:locked={!(game.placements[c.id] && taxon)}>
      {#if game.placements[c.id] && taxon}
        <div class="fiche-icon"><Icon name={CATEGORY_ICON[c.categorie]} size={26} /></div>
        <h3>{taxon.nomFrancais}</h3>
        <p class="latin">{taxon.nomScientifique}</p>
        <p class="muted classification">{taxon.classification}</p>
        {#if occurrence?.indiceSignalement}
          <p class="muted">
            {occurrence.indiceSignalement.nombreObservations} observations rapportées dans
            {occurrence.indiceSignalement.nombreCommunes} communes du Parc
            ({occurrence.indiceSignalement.premiereAnnee}–{occurrence.indiceSignalement.derniereAnnee}).
          </p>
        {/if}
        {#if source}
          <p class="source-chip">
            <a href={source.url} target="_blank" rel="noreferrer">{source.nom}</a>
          </p>
        {/if}
      {:else}
        <div class="fiche-icon locked-icon"><Icon name="lock" size={22} /></div>
        <h3>???</h3>
        <p class="muted">Encore à découvrir.</p>
      {/if}
    </article>
  {/each}
</section>

<style>
  .fiche {
    position: relative;
    text-align: center;
  }
  .fiche-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: var(--vert-tendre);
    color: white;
    margin: 0 auto 10px;
  }
  .locked {
    opacity: 0.75;
  }
  .locked-icon {
    background: var(--papier-carte);
    color: var(--texte-doux);
  }
  .latin {
    font-style: italic;
    color: var(--texte-doux);
  }
  .classification {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .source-chip {
    margin-top: 10px;
    font-size: 0.8rem;
  }
  .source-chip a {
    background: var(--papier-carte);
    padding: 4px 10px;
    border-radius: 999px;
    text-decoration: none;
    color: var(--bleu-dark);
  }
  .source-chip a:hover {
    background: var(--papier-fonce);
  }
</style>
