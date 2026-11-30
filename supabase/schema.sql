-- L'Atlas des Trouvailles — comptes joueurs (voir README.md "Comptes (Supabase)").
-- À exécuter une fois dans l'éditeur SQL du projet Supabase (Dashboard > SQL Editor).

create table if not exists public.game_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pseudo text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.game_saves enable row level security;

create policy "Lecture de sa propre sauvegarde"
  on public.game_saves for select
  using (auth.uid() = user_id);

create policy "Création de sa propre sauvegarde"
  on public.game_saves for insert
  with check (auth.uid() = user_id);

create policy "Mise à jour de sa propre sauvegarde"
  on public.game_saves for update
  using (auth.uid() = user_id);

-- Important : dans Authentication > Providers > Email, désactive "Confirm email".
-- Le jeu utilise un pseudo (pas une vraie adresse) ; aucun email de confirmation
-- ne peut donc jamais être reçu.
