-- Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
-- Satranç: arkadaşlar arasında kodla oynanan oyunlar.
--  - Oyunu kuran beyaz ya da siyah seçer; arkadaşı 6 haneli kodla ya da bağlantıyla katılır.
--  - Hamleler RPC ile eklenir: sıra kimdeyse yalnızca o oynar, hamle numarası tutmazsa reddedilir
--    (iki cihaz aynı anda yazamaz). Kurallar tarayıcıda chess.js ile denetlenir; rakip de her
--    hamleyi baştan oynayıp doğrular.
--  - Oyuncular oyunu canlı izler (postgres_changes) ve "chess:<id>" kanalında birbirini görür (presence).

create table public.chess_games (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_by uuid not null references auth.users on delete cascade default auth.uid(),
  white uuid references auth.users on delete set null,
  black uuid references auth.users on delete set null,
  moves text[] not null default '{}' check (cardinality(moves) <= 1000),
  fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' check (char_length(fen) < 100),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'mate', 'draw', 'resign', 'abandoned')),
  result text check (result in ('1-0', '0-1', '1/2-1/2')),
  reason text check (char_length(reason) < 40),
  draw_offer uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.chess_games (white);
create index on public.chess_games (black);
create index on public.chess_games (created_by);
create trigger chess_touch before update on public.chess_games for each row execute function public.touch_updated_at();

alter table public.chess_games enable row level security;
create policy "satranç: oyuncular görür" on public.chess_games for select to authenticated
  using ((select auth.uid()) in (white, black, created_by));
-- ekleme ve değiştirme yalnızca aşağıdaki fonksiyonlarla

create function public.chess_player(gid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.chess_games g where g.id = gid and (select auth.uid()) in (g.white, g.black))
$$;
create function public.topic_chess(t text) returns uuid
language sql immutable set search_path = '' as $$
  select case when t ~ '^chess:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then substr(t, 7)::uuid end
$$;
create policy "satranç kanalı: oyuncular dinler" on realtime.messages for select to authenticated using (
  realtime.messages.extension in ('broadcast', 'presence') and public.chess_player(public.topic_chess((select realtime.topic()))));
create policy "satranç kanalı: oyuncular gönderir" on realtime.messages for insert to authenticated with check (
  realtime.messages.extension in ('broadcast', 'presence') and public.chess_player(public.topic_chess((select realtime.topic()))));

alter publication supabase_realtime add table public.chess_games;

-- yeni oyun: p_color 'w', 'b' ya da 'r' (rastgele)
create function public.chess_new(p_color text) returns public.chess_games
language plpgsql security definer set search_path = '' as $$
declare v public.chess_games; me uuid := (select auth.uid()); c text := p_color;
begin
  if me is null then raise exception 'Giriş gerekli' using errcode = 'P0001'; end if;
  if (select count(*) from public.chess_games where created_by = me and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Çok fazla oyun açtın; biraz sonra tekrar dene.' using errcode = 'P0001';
  end if;
  if c not in ('w', 'b') then c := case when random() < .5 then 'w' else 'b' end; end if;
  insert into public.chess_games (code, created_by, white, black)
  values (public.gen_code(6), me, case when c = 'w' then me end, case when c = 'b' then me end)
  returning * into v;
  return v;
end $$;

-- koda katıl
create function public.chess_join(p_code text) returns public.chess_games
language plpgsql security definer set search_path = '' as $$
declare v public.chess_games; me uuid := (select auth.uid());
begin
  if me is null then raise exception 'Giriş gerekli' using errcode = 'P0001'; end if;
  select * into v from public.chess_games where code = upper(trim(p_code)) for update;
  if not found then raise exception 'Bu kodla bir oyun bulunamadı.' using errcode = 'P0001'; end if;
  if me in (v.white, v.black) then return v; end if;
  if v.status <> 'waiting' then raise exception 'Bu oyun başlamış; başka biri katılmış.' using errcode = 'P0001'; end if;
  update public.chess_games set white = coalesce(white, me), black = coalesce(black, me), status = 'active'
   where id = v.id returning * into v;
  return v;
end $$;

-- hamle: p_ply = bu hamlenin sırası (1 = beyazın ilk hamlesi)
create function public.chess_move(p_id uuid, p_ply int, p_san text, p_fen text, p_status text default null, p_result text default null, p_reason text default null) returns public.chess_games
language plpgsql security definer set search_path = '' as $$
declare v public.chess_games; me uuid := (select auth.uid());
begin
  select * into v from public.chess_games where id = p_id for update;
  if not found or me not in (v.white, v.black) then raise exception 'Bu oyunda değilsin.' using errcode = 'P0001'; end if;
  if v.status <> 'active' then raise exception 'Oyun bitti.' using errcode = 'P0001'; end if;
  if p_ply <> cardinality(v.moves) + 1 then raise exception 'Hamle sırası değişti; tahta yenileniyor.' using errcode = 'P0001'; end if;
  if (p_ply % 2 = 1 and me <> v.white) or (p_ply % 2 = 0 and me <> v.black) then raise exception 'Sıra sende değil.' using errcode = 'P0001'; end if;
  if char_length(p_san) > 10 or p_san !~ '^[a-hKQRBNO1-8x=+#-]+$' then raise exception 'Geçersiz hamle.' using errcode = 'P0001'; end if;
  update public.chess_games set moves = moves || p_san, fen = p_fen, draw_offer = null,
         status = case when p_status in ('mate', 'draw') then p_status else 'active' end,
         result = case when p_status in ('mate', 'draw') then p_result end,
         reason = case when p_status in ('mate', 'draw') then left(p_reason, 39) end
   where id = p_id returning * into v;
  return v;
end $$;

-- teslim ol, beraberlik teklif et / kabul et, bekleyen oyunu iptal et
create function public.chess_action(p_id uuid, p_action text) returns public.chess_games
language plpgsql security definer set search_path = '' as $$
declare v public.chess_games; me uuid := (select auth.uid());
begin
  select * into v from public.chess_games where id = p_id for update;
  if not found or me not in (coalesce(v.white, v.created_by), coalesce(v.black, v.created_by)) then raise exception 'Bu oyunda değilsin.' using errcode = 'P0001'; end if;
  if p_action = 'cancel' and v.status = 'waiting' then
    update public.chess_games set status = 'abandoned' where id = p_id returning * into v;
  elsif v.status <> 'active' then raise exception 'Oyun bitti.' using errcode = 'P0001';
  elsif p_action = 'resign' then
    update public.chess_games set status = 'resign', result = case when me = white then '0-1' else '1-0' end, reason = 'teslim', draw_offer = null where id = p_id returning * into v;
  elsif p_action = 'draw' then
    if v.draw_offer is not null and v.draw_offer <> me then
      update public.chess_games set status = 'draw', result = '1/2-1/2', reason = 'anlaşma', draw_offer = null where id = p_id returning * into v;
    else
      update public.chess_games set draw_offer = me where id = p_id returning * into v;
    end if;
  elsif p_action = 'nodraw' then
    update public.chess_games set draw_offer = null where id = p_id returning * into v;
  else raise exception 'Geçersiz işlem.' using errcode = 'P0001';
  end if;
  return v;
end $$;

-- oyunlarım (rakibin adıyla)
create function public.chess_list() returns table (id uuid, code text, white uuid, black uuid, white_name text, black_name text, moves int, status text, result text, reason text, draw_offer uuid, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select g.id, g.code, g.white, g.black, pw.name, pb.name, cardinality(g.moves), g.status, g.result, g.reason, g.draw_offer, g.updated_at
    from public.chess_games g
    left join public.profiles pw on pw.id = g.white
    left join public.profiles pb on pb.id = g.black
   where (select auth.uid()) in (g.white, g.black, g.created_by) and g.status <> 'abandoned'
   order by (g.status in ('waiting', 'active')) desc, g.updated_at desc
   limit 40
$$;
-- tek oyun ve oyuncuların adları
create function public.chess_names(p_id uuid) returns table (white_name text, black_name text)
language sql stable security definer set search_path = '' as $$
  select pw.name, pb.name from public.chess_games g
    left join public.profiles pw on pw.id = g.white left join public.profiles pb on pb.id = g.black
   where g.id = p_id and (select auth.uid()) in (g.white, g.black, g.created_by)
$$;

revoke execute on function public.chess_player(uuid), public.chess_new(text), public.chess_join(text), public.chess_move(uuid, int, text, text, text, text, text),
  public.chess_action(uuid, text), public.chess_list(), public.chess_names(uuid) from public, anon;
grant execute on function public.chess_player(uuid), public.chess_new(text), public.chess_join(text), public.chess_move(uuid, int, text, text, text, text, text),
  public.chess_action(uuid, text), public.chess_list(), public.chess_names(uuid) to authenticated;
