-- Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
-- Düello kanalı: "duel:<id>" kanalında yalnızca oyuncular birbirini görür (presence) ve rövanş teklifi gönderir.
create function public.duel_player(did uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.duels d where d.id = did and (select auth.uid()) in (d.p1, d.p2, d.created_by))
$$;
create function public.topic_duel(t text) returns uuid
language sql immutable set search_path = '' as $$
  select case when t ~ '^duel:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then substr(t, 6)::uuid end
$$;
revoke execute on function public.duel_player(uuid) from public, anon;
grant execute on function public.duel_player(uuid) to authenticated;
create policy "düello kanalı: oyuncular dinler" on realtime.messages for select to authenticated using (
  realtime.messages.extension in ('broadcast', 'presence') and public.duel_player(public.topic_duel((select realtime.topic()))));
create policy "düello kanalı: oyuncular gönderir" on realtime.messages for insert to authenticated with check (
  realtime.messages.extension in ('broadcast', 'presence') and public.duel_player(public.topic_duel((select realtime.topic()))));
