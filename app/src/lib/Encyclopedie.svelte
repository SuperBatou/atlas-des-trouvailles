<script lang="ts">
  import { game } from './gameState.svelte';
  import { pilotZone, pilotCollectibles, taxonById, sourceById, occurrenceByTaxonAndZone } from './content';
</script>

<section class="grid">
  {#each pilotCollectibles as c (c.id)}
    {@const taxon = taxonById.get(c.taxonId)}
    {@const occurrence = taxon ? occurrenceByTaxonAndZone.get(`${taxon.id}:${pilotZone.id}`) : undefined}
    {@const source = occurrence ? sourceById.get(occurrence.sourceId) : undefined}
    <div class="card">
      {#if game.placements[c.id] && taxon}
        <h3>{taxon.nomFrancais}</h3>
        <p><em>{taxon.nomScientifique}</em></p>
        <p class="muted">{taxon.classification}</p>
        {#if occurrence?.indiceSignalement}
          <p class="muted">
            {occurrence.indiceSignalement.nombreObservations} observations rapportées dans
            {occurrence.indiceSignalement.nombreCommunes} communes du Parc
            ({occurrence.indiceSignalement.premiereAnnee}–{occurrence.indiceSignalement.derniereAnnee}).
          </p>
        {/if}
        {#if source}
          <p class="muted">Source : <a href={source.url} target="_blank" rel="noreferrer">{source.nom}</a></p>
        {/if}
      {:else}
        <h3>???</h3>
        <p class="muted">Encore à découvrir.</p>
      {/if}
    </div>
  {/each}
</section>
