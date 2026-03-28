-- Celebr8 MVP schema (run in Supabase SQL editor or via CLI)
-- Requires: gen_random_uuid() (PostgreSQL 13+)

create type public.project_status as enum (
  'draft',
  'generating',
  'ready',
  'published',
  'archived'
);

create type public.occasion_type as enum (
  'birthday',
  'anniversary',
  'proposal',
  'graduation',
  'naming',
  'retirement',
  'custom'
);

create type public.scene_type as enum (
  'intro',
  'memory',
  'tribute',
  'gallery',
  'message',
  'proposal_reveal',
  'outro'
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  plan text not null default 'free' check (plan in ('free', 'starter', 'pro', 'enterprise')),
  locale text default 'en-NG',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  occasion_type public.occasion_type not null default 'birthday',
  honoree_name text not null,
  honoree_dob date,
  user_answers jsonb not null default '{}'::jsonb,
  ai_script jsonb not null default '{}'::jsonb,
  theme_id text not null default 'midnight_gold',
  music_track_id text,
  voiceover_language text not null default 'en',
  voiceover_style text not null default 'ai_natural',
  status public.project_status not null default 'draft',
  published_at timestamptz,
  public_slug text unique,
  allow_contributors boolean not null default true,
  contributor_token text unique,
  view_count integer not null default 0,
  is_tv_optimised boolean not null default true,
  final_video_url text,
  final_video_vertical_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_user_id_idx on public.projects (user_id);
create index projects_public_slug_idx on public.projects (public_slug) where public_slug is not null;

alter table public.projects enable row level security;

create policy "projects_owner_all"
  on public.projects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "projects_public_read_published"
  on public.projects for select
  using (status = 'published'::public.project_status);

create table public.scenes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  scene_index integer not null,
  scene_type public.scene_type not null,
  duration_seconds integer not null default 8,
  ai_copy text,
  voiceover_text text,
  voiceover_audio_url text,
  background_image_url text,
  media_items jsonb not null default '[]'::jsonb,
  animation_preset text not null default 'cinematic_fade',
  text_animation text not null default 'fade_up',
  ai_generated_image_url text,
  created_at timestamptz not null default now(),
  unique (project_id, scene_index)
);

create index scenes_project_id_idx on public.scenes (project_id);

alter table public.scenes enable row level security;

create policy "scenes_owner_all"
  on public.scenes for all
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  );

create policy "scenes_public_read_published"
  on public.scenes for select
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published'::public.project_status
    )
  );

create or replace function public.touch_project_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch_updated on public.projects;

create trigger projects_touch_updated
  before update on public.projects
  for each row execute function public.touch_project_updated_at();
