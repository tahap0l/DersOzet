-- Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
-- Spotify hesabı bağlama yalnızca izin listesindekilere görünür.
-- Spotify'ın Personal seviyesi kişisel kullanım içindir ve en fazla 5 hesaba izin verir;
-- listedeki kişiler Spotify geliştirici panelinde de eklenmiş olmalı. Liste SQL ile yönetilir.
create table public.spotify_allow (
  user_id uuid primary key references auth.users on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.spotify_allow enable row level security;

create function public.sp_allowed() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.spotify_allow where user_id = (select auth.uid()))
$$;
revoke execute on function public.sp_allowed() from public, anon;
grant execute on function public.sp_allowed() to authenticated;
