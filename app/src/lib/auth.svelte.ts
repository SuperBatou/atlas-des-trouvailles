import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseConfigured } from './supabase';
import { game } from './gameState.svelte';

export type AuthStatus = 'loading' | 'signed-out' | 'signed-in';

// Domaine réservé par l'IANA (RFC 2606), jamais destiné à recevoir de courrier :
// juste un identifiant technique construit à partir du pseudo pour satisfaire
// l'API d'auth par email. Nécessite "Confirm email" désactivé côté Supabase
// (Authentication > Providers > Email) : sinon Supabase tente de vérifier/envoyer
// vers cette adresse et refuse (voir README.md "Comptes (Supabase)").
const EMAIL_DOMAIN = 'atlas-trouvailles.invalid';

function slugifyPseudo(pseudo: string): string {
  return pseudo
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function pseudoToEmail(pseudo: string): string {
  return `${slugifyPseudo(pseudo)}@${EMAIL_DOMAIN}`;
}

function validatePseudo(pseudo: string): string | null {
  const slug = slugifyPseudo(pseudo);
  if (slug.length < 3) return 'Le pseudo doit contenir au moins 3 caractères (lettres ou chiffres).';
  if (slug.length > 32) return 'Le pseudo est trop long.';
  return null;
}

function validatePassword(password: string): string | null {
  if (password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères.';
  return null;
}

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('already registered') || m.includes('already exists')) {
    return 'Ce pseudo est déjà pris.';
  }
  if (m.includes('invalid login credentials')) {
    return 'Pseudo ou mot de passe incorrect.';
  }
  if (m.includes('password should be at least')) {
    return 'Le mot de passe doit contenir au moins 6 caractères.';
  }
  if (m.includes('email not confirmed')) {
    return "Compte non confirmé : désactive la confirmation d'email dans les réglages Supabase (Authentication > Providers > Email).";
  }
  return message;
}

class AuthState {
  status = $state<AuthStatus>(supabaseConfigured ? 'loading' : 'signed-out');
  pseudo = $state<string | null>(null);
  error = $state<string | null>(null);
  busy = $state(false);

  constructor() {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => this.handleSession(data.session));
    supabase.auth.onAuthStateChange((_event, session) => this.handleSession(session));
  }

  private handleSession(session: Session | null) {
    if (session?.user) {
      const pseudo = (session.user.user_metadata?.pseudo as string | undefined) ?? 'Explorateur';
      this.pseudo = pseudo;
      this.status = 'signed-in';
      void game.loadForUser(session.user.id, pseudo);
    } else {
      this.pseudo = null;
      this.status = 'signed-out';
      game.resetToSignedOut();
    }
  }

  async signUp(pseudo: string, password: string) {
    if (!supabase) return;
    const pseudoError = validatePseudo(pseudo);
    if (pseudoError) {
      this.error = pseudoError;
      return;
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      this.error = passwordError;
      return;
    }
    this.busy = true;
    this.error = null;
    const { error } = await supabase.auth.signUp({
      email: pseudoToEmail(pseudo),
      password,
      options: { data: { pseudo: pseudo.trim() } },
    });
    this.busy = false;
    if (error) this.error = translateAuthError(error.message);
  }

  async signIn(pseudo: string, password: string) {
    if (!supabase) return;
    if (!pseudo.trim() || !password) {
      this.error = 'Pseudo et mot de passe requis.';
      return;
    }
    this.busy = true;
    this.error = null;
    const { error } = await supabase.auth.signInWithPassword({
      email: pseudoToEmail(pseudo),
      password,
    });
    this.busy = false;
    if (error) this.error = translateAuthError(error.message);
  }

  async signOut() {
    if (!supabase) return;
    this.busy = true;
    await supabase.auth.signOut();
    this.busy = false;
  }

  clearError() {
    this.error = null;
  }
}

export const auth = new AuthState();
