<script lang="ts">
  import { game } from './gameState.svelte';
  import { auth } from './auth.svelte';
  import { supabaseConfigured } from './supabase';
  import Icon from './Icon.svelte';

  let importFeedback = $state('');
  let testFeedback = $state('');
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

  function grantTestMoney() {
    game.grantTestMoney();
    testFeedback = '+10 000 pièces ajoutées.';
  }

  function resetGame() {
    if (confirm('Réinitialiser complètement la partie ? Cette action est irréversible.')) {
      game.resetGame();
      importFeedback = 'Partie réinitialisée.';
    }
  }
</script>

<section class="card">
  <h2><Icon name="gear" /> Paramètres</h2>
</section>

{#if supabaseConfigured}
  <section class="card">
    <h3><Icon name="lock" size={18} /> Compte</h3>
    <p class="muted">
      Connecté comme <strong>{auth.pseudo}</strong>. La progression est liée à ce compte et
      synchronisée automatiquement.
    </p>
    <button class="terre-cuite" onclick={() => auth.signOut()}>Se déconnecter</button>
  </section>
{/if}

<section class="card">
  <h3><Icon name="download" size={18} /> Sauvegarde</h3>
  <p class="muted">
    {#if supabaseConfigured}
      La partie est synchronisée avec ton compte et mise en cache dans ce navigateur. Exporte un
      fichier pour en garder une copie hors ligne.
    {:else}
      La partie est sauvegardée automatiquement dans ce navigateur (localStorage). Exporte un
      fichier pour la garder ou la transférer vers un autre appareil.
    {/if}
  </p>
  <div class="row-wrap">
    <button onclick={exportSave}><Icon name="download" size={16} /> Exporter la sauvegarde</button>
  </div>

  <p class="muted" style="margin-top: 14px;">Importer un fichier de sauvegarde :</p>
  <label class="file-input">
    <Icon name="upload" size={16} />
    Choisir un fichier
    <input type="file" accept="application/json" bind:this={fileInput} onchange={onFileChosen} />
  </label>

  {#if importFeedback}<p class="feedback">{importFeedback}</p>{/if}
</section>

<section class="card test-mode">
  <h3><Icon name="sparkle" size={18} /> Mode test</h3>
  <p class="muted">
    Argent fictif pour tester la boutique et l'équilibrage rapidement. N'affecte pas les
    données naturalistes ni la progression normale.
  </p>
  <button class="terre-cuite" onclick={grantTestMoney}>
    <Icon name="coin" size={16} /> Ajouter 10 000 pièces
  </button>
  {#if testFeedback}<p class="feedback">{testFeedback}</p>{/if}
</section>

<section class="card danger">
  <h3><Icon name="lock" size={18} /> Réinitialisation</h3>
  <p class="muted">Efface toute la progression (argent, collection, doublons, améliorations).</p>
  <button class="terre-cuite" onclick={resetGame}>Réinitialiser la partie</button>
</section>

<style>
  .file-input {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--bleu);
    color: white;
    border-radius: 999px;
    padding: 10px 18px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: var(--shadow-sm);
  }
  .file-input:hover {
    background: var(--bleu-dark);
  }
  .file-input input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
  .feedback {
    margin-top: 10px;
    font-family: var(--police-accent);
    font-size: 1.1rem;
    color: var(--vert-foret);
  }
  .danger {
    border-color: var(--terre-cuite);
  }
  .test-mode {
    border: 3px dashed var(--rarete-rare);
  }
</style>
