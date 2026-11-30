<script lang="ts">
  import Icon from './Icon.svelte';
  import { auth } from './auth.svelte';

  let mode = $state<'connexion' | 'inscription'>('connexion');
  let pseudo = $state('');
  let password = $state('');
  let confirmPassword = $state('');

  function switchMode(next: 'connexion' | 'inscription') {
    mode = next;
    auth.clearError();
    password = '';
    confirmPassword = '';
  }

  async function onSubmit(e: Event) {
    e.preventDefault();
    if (mode === 'inscription') {
      if (password !== confirmPassword) {
        auth.error = 'Les deux mots de passe ne correspondent pas.';
        return;
      }
      await auth.signUp(pseudo, password);
    } else {
      await auth.signIn(pseudo, password);
    }
  }
</script>

<div class="auth-screen">
  <div class="auth-card card">
    <h1><Icon name="leaf" size={26} /> L'Atlas des Trouvailles</h1>
    <p class="muted">Connecte-toi pour retrouver ton carnet de terrain, où que tu joues.</p>

    <div class="auth-tabs">
      <button
        type="button"
        class:active={mode === 'connexion'}
        onclick={() => switchMode('connexion')}
      >
        Connexion
      </button>
      <button
        type="button"
        class:active={mode === 'inscription'}
        onclick={() => switchMode('inscription')}
      >
        Créer un compte
      </button>
    </div>

    <form onsubmit={onSubmit}>
      <label class="field">
        <span>Pseudo</span>
        <input type="text" bind:value={pseudo} autocomplete="username" maxlength="32" required />
      </label>
      <label class="field">
        <span>Mot de passe</span>
        <input
          type="password"
          bind:value={password}
          autocomplete={mode === 'inscription' ? 'new-password' : 'current-password'}
          minlength="6"
          required
        />
      </label>
      {#if mode === 'inscription'}
        <label class="field">
          <span>Confirme le mot de passe</span>
          <input type="password" bind:value={confirmPassword} autocomplete="new-password" minlength="6" required />
        </label>
      {/if}

      {#if auth.error}<p class="auth-error">{auth.error}</p>{/if}

      <button type="submit" class="cta" disabled={auth.busy}>
        <Icon name="lock" size={16} />
        {mode === 'inscription' ? 'Créer mon compte' : 'Se connecter'}
      </button>
    </form>
  </div>
</div>

<style>
  .auth-screen {
    min-height: 100svh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
  }

  .auth-card {
    max-width: 380px;
    width: 100%;
    text-align: center;
  }

  .auth-card h1 {
    font-size: 1.3rem;
    justify-content: center;
    margin-bottom: 4px;
  }

  .auth-tabs {
    display: flex;
    gap: 6px;
    margin: 18px 0 16px;
    background: var(--papier-carte);
    border-radius: 999px;
    padding: 4px;
  }

  .auth-tabs button {
    flex: 1;
    background: transparent;
    color: var(--texte-doux);
    box-shadow: none;
    padding: 8px 10px;
    font-size: 0.9rem;
  }

  .auth-tabs button:hover:not(:disabled) {
    background: transparent;
    transform: none;
    color: var(--vert-foret);
  }

  .auth-tabs button.active {
    background: var(--papier-blanc);
    color: var(--vert-foret);
    box-shadow: var(--shadow-sm);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    text-align: left;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-weight: 700;
    font-size: 0.88rem;
    color: var(--texte-doux);
  }

  .field input {
    font: inherit;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    border: 2px solid var(--papier-fonce);
    background: var(--papier-blanc);
    color: var(--texte);
  }

  .field input:focus-visible {
    border-color: var(--ambre-dark);
  }

  .auth-error {
    margin: 0;
    color: var(--terre-cuite-dark);
    font-weight: 700;
    font-size: 0.88rem;
  }

  .cta {
    justify-content: center;
    margin-top: 4px;
  }
</style>
