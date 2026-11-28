<script lang="ts">
  import { game } from './gameState.svelte';

  let importFeedback = $state('');
  let fileInput: HTMLInputElement | undefined;

  function exportSave() {
    const blob = new Blob([game.exportSave()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas-des-trouvailles-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onFileChosen(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = game.importSave(text);
    importFeedback = result.ok
      ? 'Sauvegarde importée avec succès.'
      : `Échec de l'import : ${result.error}`;
    input.value = '';
  }

  function resetGame() {
    if (confirm('Réinitialiser complètement la partie ? Cette action est irréversible.')) {
      game.resetGame();
      importFeedback = 'Partie réinitialisée.';
    }
  }
</script>

<section class="card">
  <h2>Sauvegarde</h2>
  <p class="muted">
    La partie est sauvegardée automatiquement dans ce navigateur (localStorage). Exporte un
    fichier pour la garder ou la transférer vers un autre appareil.
  </p>
  <button onclick={exportSave}>Exporter la sauvegarde</button>

  <p class="muted" style="margin-top: 12px;">Importer un fichier de sauvegarde :</p>
  <input type="file" accept="application/json" bind:this={fileInput} onchange={onFileChosen} />

  {#if importFeedback}<p class="muted">{importFeedback}</p>{/if}
</section>

<section class="card">
  <h2>Réinitialisation</h2>
  <p class="muted">Efface toute la progression (argent, collection, doublons, améliorations).</p>
  <button class="secondary" onclick={resetGame}>Réinitialiser la partie</button>
</section>
