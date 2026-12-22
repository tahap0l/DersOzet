-- Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
-- Sosyal özellikler ve yönetim:
--   arkadaşlar, isteğe bağlı çalışma durumu, davetler, çalışma arkadaşı eşleştirme, odada ortak tahta,
--   sınıf forumu ve öğretmene soru, haftalık sınıf hedefleri, canlı mini sınavlar,
--   duyurular, özellik anahtarları, hatalı soru bildirimi ve genişletilmiş yönetici işlemleri.
--
-- Yeni tablolara tarayıcıdan doğrudan erişilemez: RLS açıktır ve kural yoktur. Her işlem aşağıdaki
-- fonksiyonlardan geçer; yetkiyi, hız sınırını ve engelleri fonksiyonun kendisi denetler.
-- Dosya bir kez çalıştırılır. Bir hata olursa hiçbir değişiklik kalmaz (tek işlem).

begin;

-- ───────────────────────── tablolar ─────────────────────────

-- yöneticinin açıp kapattığı özellikler; kaydı olmayan özellik açıktır
create table public.app_flags (
  key text primary key check (key ~ '^[a-z_]{2,30}$'),
  acik boolean not null default true,
  note text not null default '' check (char_length(note) <= 200),
  updated_at timestamptz not null default now()
);

-- yöneticinin panelden değiştirebildiği sayılar
create table public.app_ayar (
  key text primary key check (key in ('ai_limit')),
  deger int not null check (deger between 0 and 1000),
  updated_at timestamptz not null default now()
);

-- duyurular; user_id doluysa yalnız o kişiye görünür
create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 80),
  body text not null default '' check (char_length(body) <= 600),
  link text not null default '' check (char_length(link) <= 200 and (link = '' or link ~ '^(https://|#/)')),
  hedef text not null default 'herkes' check (hedef in ('herkes', 'ogrenci', 'hoca')),
  tur text not null default 'bilgi' check (tur in ('bilgi', 'yeni', 'uyari', 'bakim')),
  user_id uuid references auth.users on delete cascade,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index on public.notices (starts_at desc);
create index on public.notices (user_id);

-- uygulamadaki soru bankasında gizlenen sorular ve soru hatası bildirimleri
create table public.q_hidden (
  qid text primary key check (char_length(qid) <= 60),
  reason text not null default '' check (char_length(reason) <= 200),
  created_at timestamptz not null default now()
);
create table public.q_reports (
  id bigint generated always as identity primary key,
  qid text not null check (char_length(qid) <= 60),
  src text not null default 'banka' check (src in ('banka', 'gunun', 'duello', 'sinav')),
  reason text not null default '' check (char_length(reason) <= 60),
  note text not null default '' check (char_length(note) <= 300),
  q text not null default '' check (char_length(q) <= 600),
  user_id uuid references auth.users on delete set null,
  acik boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.q_reports (acik, qid);
create index on public.q_reports (user_id);

-- maskot görünüşü, seviye ve çerçeve: { tur, renk, kanat, bas, …, cer, lv }
alter table public.profiles add column look jsonb not null default '{}'::jsonb
  check (jsonb_typeof(look) = 'object' and pg_column_size(look) < 1000);

-- arkadaşlık: her çift bir satır (a < b)
create table public.friend_codes (
  user_id uuid primary key references auth.users on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);
create table public.friends (
  a uuid not null references auth.users on delete cascade,
  b uuid not null references auth.users on delete cascade,
  isteyen uuid not null,
  ok boolean not null default false,
  created_at timestamptz not null default now(),
  ok_at timestamptz,
  primary key (a, b),
  check (a < b),
  check (isteyen in (a, b))
);
create index on public.friends (b);
create table public.blocks (
  user_id uuid not null references auth.users on delete cascade,
  blocked uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked)
);
create index on public.blocks (blocked);

-- yalnız paylaşmayı açanların satırı olur; kapatınca silinir
create table public.study_status (
  user_id uuid primary key references auth.users on delete cascade,
  st text not null check (st in ('calisiyor', 'mola', 'bos')),
  text text not null default '' check (char_length(text) <= 80),
  since timestamptz not null default now(),
  seen timestamptz not null default now()
);

-- arkadaşa davet ya da dürtme
create table public.pings (
  id bigint generated always as identity primary key,
  from_id uuid not null references auth.users on delete cascade,
  to_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('dur', 'oda', 'satranc', 'duello')),
  ref text not null default '' check (char_length(ref) <= 60),
  title text not null default '' check (char_length(title) <= 80),
  seen boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.pings (to_id, seen, created_at desc);
create index on public.pings (from_id, created_at desc);

-- çalışma arkadaşı eşleştirme: serbest yazı, ses ve görüntü yoktur
create table public.match_queue (
  user_id uuid primary key references auth.users on delete cascade,
  subject text not null default '' check (char_length(subject) <= 40),
  dk int not null check (dk in (25, 50, 90)),
  scope text not null check (scope in ('okul', 'herkes')),
  at timestamptz not null default now(),
  seen timestamptz not null default now()
);
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references auth.users on delete cascade,
  b uuid not null references auth.users on delete cascade,
  a_subject text not null default '',
  b_subject text not null default '',
  dk int not null,
  timer jsonb not null default '{}'::jsonb check (pg_column_size(timer) < 1000),
  a_like boolean not null default false,
  b_like boolean not null default false,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create index on public.matches (a, created_at desc);
create index on public.matches (b, created_at desc);

-- odadaki ortak tahta
create table public.board_strokes (
  id uuid primary key,
  room_id uuid not null references public.rooms on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  s jsonb not null check (jsonb_typeof(s) = 'object' and pg_column_size(s) < 40000),
  created_at timestamptz not null default now()
);
create index on public.board_strokes (room_id, created_at);
create index on public.board_strokes (user_id);

-- sınıf forumu ve öğretmene soru. gizli: yalnız yazan ve hocalar görür
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions on delete cascade,
  class_id uuid references public.classes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  hoca uuid references auth.users on delete set null,
  kind text not null check (kind in ('soru', 'konu', 'duyuru')),
  gizli boolean not null default false,
  subject text not null default '' check (char_length(subject) <= 40),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  body text not null default '' check (char_length(body) <= 2000),
  photo text check (photo is null or char_length(photo) <= 200),
  cozuldu boolean not null default false,
  sabit boolean not null default false,
  n int not null default 0,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);
create index on public.posts (institution_id, class_id, last_at desc);
create index on public.posts (user_id);
create index on public.posts (photo) where photo is not null;
create table public.replies (
  id bigint generated always as identity primary key,
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  body text not null default '' check (char_length(body) <= 2000),
  photo text check (photo is null or char_length(photo) <= 200),
  dogru boolean not null default false,
  created_at timestamptz not null default now(),
  check (char_length(btrim(body)) > 0 or photo is not null)
);
create index on public.replies (post_id, created_at);
create index on public.replies (user_id);
create index on public.replies (photo) where photo is not null;

-- haftalık sınıf hedefleri; toplam, öğrencilerin haftalık özetinden hesaplanır
alter table public.weekly_stats add column questions int not null default 0 check (questions between 0 and 100000);
create table public.class_goals (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete cascade,
  week_start date not null,
  kind text not null check (kind in ('dk', 'soru', 'gorev')),
  target int not null check (target between 1 and 10000000),
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  unique (class_id, week_start, kind)
);

-- canlı mini sınavlar; doğru cevaplar ayrı tabloda durur, sınav bitmeden kimseye gitmez
create table public.live_quizzes (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.institutions on delete cascade,
  class_id uuid references public.classes on delete cascade,
  room_id uuid references public.rooms on delete cascade,
  created_by uuid not null references auth.users on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  qs jsonb not null check (jsonb_typeof(qs) = 'array' and pg_column_size(qs) < 200000),
  n int not null check (n between 1 and 40),
  secs int not null check (secs between 30 and 10800),
  durum text not null default 'lobi' check (durum in ('lobi', 'acik', 'bitti')),
  started_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  check (class_id is not null or room_id is not null)
);
create index on public.live_quizzes (class_id, created_at desc);
create index on public.live_quizzes (room_id, created_at desc);
create index on public.live_quizzes (created_by);
create table public.live_quiz_keys (
  quiz_id uuid primary key references public.live_quizzes on delete cascade,
  key jsonb not null
);
create table public.live_quiz_results (
  quiz_id uuid not null references public.live_quizzes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  ans jsonb not null default '[]'::jsonb check (jsonb_typeof(ans) = 'array' and pg_column_size(ans) < 4000),
  d int, y int, b int, ms int,
  started_at timestamptz not null default now(),
  done_at timestamptz,
  primary key (quiz_id, user_id)
);
create index on public.live_quiz_results (user_id);

-- şikâyetler artık forumdan ve eşleşmeden de gelebilir
alter table public.reports
  add column post_id uuid references public.posts on delete set null,
  add column reply_id bigint references public.replies on delete set null,
  add column match_id uuid references public.matches on delete set null,
  add column closed_note text not null default '' check (char_length(closed_note) <= 300),
  add column closed_at timestamptz;
create index on public.reports (post_id);
create index on public.reports (reply_id);
create index on public.reports (match_id);

-- yönetici işlemlerinin kaydı
create table public.admin_log (
  id bigint generated always as identity primary key,
  admin uuid references auth.users on delete set null,
  action text not null,
  target text not null default '',
  detail jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);
create index on public.admin_log (at desc);

alter table public.app_flags enable row level security;
alter table public.app_ayar enable row level security;
alter table public.notices enable row level security;
alter table public.q_hidden enable row level security;
alter table public.q_reports enable row level security;
alter table public.friend_codes enable row level security;
alter table public.friends enable row level security;
alter table public.blocks enable row level security;
alter table public.study_status enable row level security;
alter table public.pings enable row level security;
alter table public.match_queue enable row level security;
alter table public.matches enable row level security;
alter table public.board_strokes enable row level security;
alter table public.posts enable row level security;
alter table public.replies enable row level security;
alter table public.class_goals enable row level security;
alter table public.live_quizzes enable row level security;
alter table public.live_quiz_keys enable row level security;
alter table public.live_quiz_results enable row level security;
alter table public.admin_log enable row level security;
revoke all on public.app_flags, public.app_ayar, public.notices, public.q_hidden, public.q_reports, public.friend_codes, public.friends,
  public.blocks, public.study_status, public.pings, public.match_queue, public.matches, public.board_strokes, public.posts,
  public.replies, public.class_goals, public.live_quizzes, public.live_quiz_keys, public.live_quiz_results, public.admin_log
  from anon, authenticated;

-- ───────────────────────── iç yardımcılar (istemci çağıramaz) ─────────────────────────

-- giriş yapan kişi; engelli hesap işlem yapamaz (eski oturumu bir saat daha geçerli olabilir)
create function public.ben() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := (select auth.uid());
begin
  if v is null then raise exception 'Giriş yapmalısın.'; end if;
  if exists (select 1 from auth.users u where u.id = v and u.banned_until > now()) then raise exception 'Hesabın kısıtlandı.'; end if;
  return v;
end $$;

create function public.ozellik(p_key text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select f.acik from public.app_flags f where f.key = p_key), true)
$$;
create function public.ozellik_gerek(p_key text) returns void
language plpgsql stable security definer set search_path = '' as $$
begin if not public.ozellik(p_key) then raise exception 'Bu özellik şu an kapalı.'; end if; end $$;

-- canlı kanala haber. Kanal çalışmazsa işlem bozulmaz; uygulama arada kendisi de sorar.
create function public.haber(p_topic text, p_event text, p_data jsonb default '{}'::jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  begin perform realtime.send(p_data, p_event, p_topic, true); exception when others then null; end;
end $$;

-- başkasına gösterilen bilgi
create function public.kisi(p uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', x.id, 'name', x.name, 'kind', x.kind, 'branch', x.branch, 'grade', x.grade, 'track', x.track, 'look', x.look)
    from public.profiles x where x.id = p
$$;

create function public.arkadas_mi(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friends f where f.a = least(x, y) and f.b = greatest(x, y) and f.ok)
$$;
create function public.engelli_mi(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks k where (k.user_id = x and k.blocked = y) or (k.user_id = y and k.blocked = x))
$$;
create function public.sinif_no(g text) returns int
language sql immutable set search_path = '' as $$
  select case g when '9' then 9 when '10' then 10 when '11' then 11 when '12' then 12 when 'mezun' then 13 end
$$;
create function public.sade(t text) returns text
language sql immutable set search_path = '' as $$
  select lower(translate(coalesce(t, ''), 'İIıŞşĞğÜüÖöÇç', 'iiissgguuoocc'))
$$;

-- ───────────────────────── açılış bilgisi ─────────────────────────

-- hesapsız da çağrılır: kapalı özellikler, geçerli duyurular, gizlenen sorular
create function public.app_config() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('v', 21, 'simdi', now(),
    'kapali', coalesce((select jsonb_object_agg(f.key, f.note) from public.app_flags f where not f.acik), '{}'::jsonb),
    'duyuru', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'title', n.title, 'body', n.body, 'link', n.link, 'hedef', n.hedef, 'tur', n.tur,
        'at', n.starts_at, 'ozel', n.user_id is not null) order by n.starts_at desc)
      from public.notices n where n.starts_at <= now() and (n.ends_at is null or n.ends_at > now())
        and (n.user_id is null or n.user_id = (select auth.uid()))), '[]'::jsonb),
    'gizli', coalesce((select jsonb_agg(h.qid) from public.q_hidden h), '[]'::jsonb))
$$;

create function public.q_report(p_qid text, p_src text, p_reason text, p_note text default '', p_q text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  if (select count(*) from public.q_reports where user_id = v_me and created_at > now() - interval '1 day') >= 20 then
    raise exception 'Bugün çok fazla bildirim gönderdin.';
  end if;
  if exists (select 1 from public.q_reports where user_id = v_me and qid = p_qid and acik) then return; end if;
  insert into public.q_reports (qid, src, reason, note, q, user_id)
  values (left(p_qid, 60), p_src, left(coalesce(p_reason, ''), 60), left(btrim(coalesce(p_note, '')), 300), left(coalesce(p_q, ''), 600), v_me);
end $$;

-- ───────────────────────── arkadaşlık ─────────────────────────

create function public.friend_code(p_new boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v text;
begin
  select code into v from public.friend_codes where user_id = v_me;
  if v is not null and not p_new then return v; end if;
  for i in 1..6 loop
    begin
      v := public.gen_code(7);
      insert into public.friend_codes (user_id, code) values (v_me, v)
      on conflict (user_id) do update set code = excluded.code, created_at = now();
      return v;
    exception when unique_violation then null; end;
  end loop;
  raise exception 'Kod oluşturulamadı, tekrar dene.';
end $$;

-- kodla ya da ortak sınıf / oda / eşleşme üzerinden istek. Karşı taraf zaten istemişse arkadaş olunur.
create function public.friend_add(p_code text default null, p_user uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_to uuid; v_row public.friends; v_ad text; v_ben text; v_tur text;
begin
  perform public.ozellik_gerek('arkadas');
  if p_code is not null then
    select user_id into v_to from public.friend_codes where code = upper(btrim(p_code));
    if v_to is null then raise exception 'Bu arkadaş kodu geçerli değil.'; end if;
  elsif p_user is not null and public.can_see_profile(p_user) then v_to := p_user;
  else raise exception 'Kişi bulunamadı.'; end if;
  if v_to = v_me then raise exception 'Bu senin kodun. Arkadaşına gönder, o yazsın.'; end if;
  if public.engelli_mi(v_me, v_to) then raise exception 'Bu kişi eklenemiyor.'; end if;
  select name, kind into v_ad, v_tur from public.profiles where id = v_to;
  if v_tur <> (select kind from public.profiles where id = v_me) then
    raise exception 'Öğrenciler öğrencileri, hocalar hocaları ekleyebilir. Hocanla Dershanem sayfasından yazışabilirsin.';
  end if;
  select * into v_row from public.friends where a = least(v_me, v_to) and b = greatest(v_me, v_to);
  if v_row.ok then return jsonb_build_object('durum', 'zaten', 'name', v_ad, 'id', v_to); end if;
  if v_row.a is not null then
    if v_row.isteyen = v_me then return jsonb_build_object('durum', 'bekliyor', 'name', v_ad, 'id', v_to); end if;
    update public.friends set ok = true, ok_at = now() where a = v_row.a and b = v_row.b;
    select name into v_ben from public.profiles where id = v_me;
    perform public.haber('kisi:' || v_to, 'arkadas', jsonb_build_object('name', v_ben));
    return jsonb_build_object('durum', 'oldu', 'name', v_ad, 'id', v_to);
  end if;
  if (select count(*) from public.friends where isteyen = v_me and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Çok fazla istek gönderdin, biraz sonra tekrar dene.';
  end if;
  if (select count(*) from public.friends where v_me in (a, b)) >= 200 then raise exception 'Arkadaş listen dolu (200).'; end if;
  insert into public.friends (a, b, isteyen) values (least(v_me, v_to), greatest(v_me, v_to), v_me);
  select name into v_ben from public.profiles where id = v_me;
  perform public.haber('kisi:' || v_to, 'istek', jsonb_build_object('name', v_ben));
  return jsonb_build_object('durum', 'gonderildi', 'name', v_ad, 'id', v_to);
end $$;

create function public.friend_answer(p_user uuid, p_ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_ben text;
begin
  if p_ok then
    update public.friends set ok = true, ok_at = now()
     where a = least(v_me, p_user) and b = greatest(v_me, p_user) and isteyen = p_user and not ok;
    if not found then raise exception 'Bu istek artık geçerli değil.'; end if;
    select name into v_ben from public.profiles where id = v_me;
    perform public.haber('kisi:' || p_user, 'arkadas', jsonb_build_object('name', v_ben));
  else
    delete from public.friends where a = least(v_me, p_user) and b = greatest(v_me, p_user) and not ok;
  end if;
end $$;

create function public.friend_remove(p_user uuid, p_block boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  delete from public.friends where a = least(v_me, p_user) and b = greatest(v_me, p_user);
  delete from public.pings where (from_id = p_user and to_id = v_me) or (from_id = v_me and to_id = p_user);
  if p_block and p_user <> v_me then insert into public.blocks (user_id, blocked) values (v_me, p_user) on conflict do nothing; end if;
end $$;
create function public.friend_unblock(p_user uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.blocks where user_id = (select auth.uid()) and blocked = p_user
$$;

create function public.friend_list(p_week date) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  return jsonb_build_object('code', public.friend_code(),
    'list', coalesce((select jsonb_agg(public.kisi(f.o) || jsonb_build_object('since', f.ok_at,
          'durum', (select jsonb_build_object('st', s.st, 'text', s.text, 'since', s.since, 'seen', s.seen) from public.study_status s where s.user_id = f.o and s.seen > now() - interval '14 days'),
          'hafta', (select jsonb_build_object('dk', w.focus_min, 'gorev', w.tasks_done, 'seri', w.streak, 'soru', w.questions)
                      from public.weekly_stats w join public.profiles p on p.id = w.user_id where w.user_id = f.o and w.week_start = p_week and not p.rank_hidden)))
        from (select case when a = v_me then b else a end o, ok_at from public.friends where v_me in (a, b) and ok) f), '[]'::jsonb),
    'gelen', coalesce((select jsonb_agg(public.kisi(isteyen) || jsonb_build_object('at', created_at) order by created_at desc) from public.friends where v_me in (a, b) and not ok and isteyen <> v_me), '[]'::jsonb),
    'giden', coalesce((select jsonb_agg(public.kisi(case when a = v_me then b else a end) || jsonb_build_object('at', created_at) order by created_at desc) from public.friends where v_me in (a, b) and not ok and isteyen = v_me), '[]'::jsonb),
    'engel', coalesce((select jsonb_agg(jsonb_build_object('id', k.blocked, 'name', p.name)) from public.blocks k join public.profiles p on p.id = k.blocked where k.user_id = v_me), '[]'::jsonb));
end $$;

-- p_st boş gelirse paylaşım kapanır ve satır silinir
create function public.status_set(p_st text, p_text text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  if p_st is null then delete from public.study_status where user_id = v_me; return; end if;
  insert into public.study_status as s (user_id, st, text) values (v_me, p_st, left(coalesce(p_text, ''), 80))
  on conflict (user_id) do update set st = excluded.st, text = excluded.text, seen = now(),
    since = case when s.st = excluded.st and s.seen > now() - interval '15 minutes' then s.since else now() end;
end $$;

-- davet: oda için p_ref oda kimliğidir (kodu sunucu ekler), satranç ve düello için oyunun kodu
create function public.ping_send(p_to uuid, p_kind text, p_ref text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_ref text := ''; v_title text := ''; v_room public.rooms; v_id bigint;
begin
  perform public.ozellik_gerek('arkadas');
  if not public.arkadas_mi(v_me, p_to) then raise exception 'Yalnızca arkadaşlarını davet edebilirsin.'; end if;
  if exists (select 1 from public.pings where from_id = v_me and to_id = p_to and kind = p_kind and created_at > now() - interval '1 minute') then
    raise exception 'Az önce gönderdin, biraz bekle.';
  end if;
  if (select count(*) from public.pings where from_id = v_me and created_at > now() - interval '1 hour') >= 40 then raise exception 'Çok fazla davet gönderdin, biraz bekle.'; end if;
  if p_kind = 'oda' then
    select * into v_room from public.rooms where id = p_ref::uuid and not closed;
    if v_room.id is null or not public.can_access_room(v_room.id) then raise exception 'Oda bulunamadı.'; end if;
    v_title := v_room.name;
    if v_room.kind = 'private' then v_ref := v_room.code;
    else
      if not exists (select 1 from public.memberships m where m.institution_id = v_room.institution_id and m.user_id = p_to and (v_room.class_id is null or m.class_id = v_room.class_id or m.role <> 'student')) then
        raise exception 'Bu arkadaşın odanın sınıfında değil. Ona ayrı bir arkadaş odası aç.';
      end if;
      v_ref := v_room.id::text;
    end if;
  elsif p_kind in ('satranc', 'duello') then
    if p_ref !~ '^[A-Z0-9]{4,10}$' then raise exception 'Oyun kodu geçersiz.'; end if;
    v_ref := p_ref;
  elsif p_kind <> 'dur' then raise exception 'Geçersiz davet.'; end if;
  insert into public.pings (from_id, to_id, kind, ref, title) values (v_me, p_to, p_kind, v_ref, v_title) returning id into v_id;
  perform public.haber('kisi:' || p_to, 'ping', jsonb_build_object('id', v_id, 'kind', p_kind, 'ref', v_ref, 'title', v_title, 'kim', public.kisi(v_me)));
end $$;
create function public.ping_seen(p_ids bigint[]) returns void
language sql security definer set search_path = '' as $$
  update public.pings set seen = true where to_id = (select auth.uid()) and id = any(p_ids)
$$;

-- ───────────────────────── çalışma arkadaşı eşleştirme ─────────────────────────

-- karşı tarafa yalnız ad (soyadsız), sınıf, alan, ders ve maskot gider
create function public.match_info(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := (select auth.uid()); m public.matches; v_o uuid; p public.profiles;
begin
  select * into m from public.matches where id = p_id and v_me in (a, b);
  if m.id is null then return null; end if;
  v_o := case when m.a = v_me then m.b else m.a end;
  select * into p from public.profiles where id = v_o;
  return jsonb_build_object('id', m.id, 'dk', m.dk, 'timer', m.timer, 'at', m.created_at, 'bitti', m.ended_at is not null,
    'ben', case when m.a = v_me then m.a_like else m.b_like end, 'o', case when m.a = v_me then m.b_like else m.a_like end, 'arkadas', public.arkadas_mi(v_me, v_o),
    'kisi', jsonb_build_object('id', v_o, 'name', split_part(coalesce(p.name, 'Öğrenci'), ' ', 1), 'grade', p.grade, 'track', p.track, 'look', p.look,
      'subject', case when m.a = v_me then m.b_subject else m.a_subject end));
end $$;

-- her 3-5 saniyede bir çağrılır: sırada tutar, uygun biri varsa eşleştirir
create function public.match_find(p_subject text, p_dk int, p_scope text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_p public.profiles; v_o public.match_queue; v_id uuid;
begin
  perform public.ozellik_gerek('eslesme');
  select * into v_p from public.profiles where id = v_me;
  if v_p.kind <> 'student' then raise exception 'Eşleştirme öğrenciler içindir.'; end if;
  if p_scope not in ('okul', 'herkes') then raise exception 'Geçersiz seçim.'; end if;
  if p_scope = 'herkes' and public.sinif_no(v_p.grade) is null then raise exception 'Önce profilinden sınıfını seç.'; end if;
  if (select count(*) from public.matches where v_me in (a, b) and created_at > now() - interval '1 day') >= 30 then raise exception 'Bugünlük eşleşme hakkın doldu.'; end if;
  insert into public.match_queue as q (user_id, subject, dk, scope) values (v_me, left(coalesce(p_subject, ''), 40), p_dk, p_scope)
  on conflict (user_id) do update set subject = excluded.subject, dk = excluded.dk, scope = excluded.scope, seen = now(),
    at = case when q.seen < now() - interval '20 seconds' then now() else q.at end;
  -- karşı taraf beni az önce eşleştirdiyse
  select id into v_id from public.matches where v_me in (a, b) and ended_at is null and created_at > now() - interval '3 hours' order by created_at desc limit 1;
  if v_id is not null then delete from public.match_queue where user_id = v_me; return public.match_info(v_id); end if;
  delete from public.match_queue where seen < now() - interval '1 minute';
  select q.* into v_o from public.match_queue q join public.profiles p on p.id = q.user_id
   where q.user_id <> v_me and q.seen > now() - interval '12 seconds' and q.dk = p_dk and p.kind = 'student'
     and not public.engelli_mi(v_me, q.user_id)
     and (exists (select 1 from public.memberships x join public.memberships y on x.institution_id = y.institution_id where x.user_id = v_me and y.user_id = q.user_id)
          or (q.scope = 'herkes' and p_scope = 'herkes' and abs(public.sinif_no(p.grade) - public.sinif_no(v_p.grade)) <= 1))
     and not exists (select 1 from public.matches m where m.a = least(v_me, q.user_id) and m.b = greatest(v_me, q.user_id) and m.created_at > now() - interval '10 minutes')
   order by (q.subject <> '' and q.subject = p_subject) desc, (p.track = v_p.track) desc, (p.grade = v_p.grade) desc, q.at
   limit 1 for update of q skip locked;
  if v_o.user_id is null then
    return jsonb_build_object('bekliyor', true, 'n', (select count(*) from public.match_queue where seen > now() - interval '12 seconds' and user_id <> v_me));
  end if;
  delete from public.match_queue where user_id in (v_me, v_o.user_id);
  insert into public.matches (a, b, a_subject, b_subject, dk)
  values (least(v_me, v_o.user_id), greatest(v_me, v_o.user_id),
    case when v_me < v_o.user_id then left(coalesce(p_subject, ''), 40) else v_o.subject end,
    case when v_me < v_o.user_id then v_o.subject else left(coalesce(p_subject, ''), 40) end, p_dk) returning id into v_id;
  perform public.haber('kisi:' || v_o.user_id, 'esles', jsonb_build_object('id', v_id));
  return public.match_info(v_id);
end $$;
create function public.match_cancel() returns void
language sql security definer set search_path = '' as $$ delete from public.match_queue where user_id = (select auth.uid()) $$;
create function public.match_timer(p_id uuid, p_timer jsonb) returns void
language sql security definer set search_path = '' as $$
  update public.matches set timer = p_timer where id = p_id and (select auth.uid()) in (a, b) and ended_at is null
$$;
create function public.match_end(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.matches set ended_at = now() where id = p_id and (select auth.uid()) in (a, b) and ended_at is null
$$;
-- iki taraf da isterse arkadaş olurlar
create function public.match_like(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); m public.matches; v_o uuid; v_ben text;
begin
  update public.matches set a_like = a_like or a = v_me, b_like = b_like or b = v_me where id = p_id and v_me in (a, b) returning * into m;
  if m.id is null then raise exception 'Eşleşme bulunamadı.'; end if;
  v_o := case when m.a = v_me then m.b else m.a end;
  if m.a_like and m.b_like and not public.engelli_mi(m.a, m.b) then
    insert into public.friends (a, b, isteyen, ok, ok_at) values (m.a, m.b, v_me, true, now()) on conflict (a, b) do update set ok = true, ok_at = now();
  end if;
  select split_part(name, ' ', 1) into v_ben from public.profiles where id = v_me;
  perform public.haber('kisi:' || v_o, case when m.a_like and m.b_like then 'arkadas' else 'begeni' end, jsonb_build_object('name', v_ben, 'match', p_id));
  return public.match_info(p_id);
end $$;

-- ───────────────────────── odadaki ortak tahta ─────────────────────────

create function public.board_get(p_room uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.can_access_room(p_room) then raise exception 'Bu odaya erişimin yok.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'u', x.user_id, 's', x.s) order by x.created_at)
    from (select * from public.board_strokes where room_id = p_room order by created_at desc limit 3000) x), '[]'::jsonb);
end $$;
create function public.board_add(p_room uuid, p_id uuid, p_s jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  if not public.can_access_room(p_room) then raise exception 'Bu odaya erişimin yok.'; end if;
  if (select count(*) from public.board_strokes where room_id = p_room) >= 3000 then raise exception 'Tahta doldu. Odayı açan kişi tahtayı temizleyebilir.'; end if;
  insert into public.board_strokes (id, room_id, user_id, s) values (p_id, p_room, v_me, p_s) on conflict (id) do nothing;
end $$;
-- herkes kendi çizgisini, odayı açan ya da hoca hepsini siler; silinenler döner
create function public.board_del(p_room uuid, p_ids uuid[]) returns uuid[]
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v uuid[];
begin
  if not public.can_access_room(p_room) then raise exception 'Bu odaya erişimin yok.'; end if;
  with d as (delete from public.board_strokes b where b.room_id = p_room and b.id = any(p_ids) and (b.user_id = v_me or public.is_room_mod(p_room)) returning b.id)
  select array_agg(d.id) into v from d;
  return coalesce(v, '{}');
end $$;
create function public.board_clear(p_room uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_room_mod(p_room) then raise exception 'Tahtayı yalnızca odayı açan ya da hoca temizler.'; end if;
  delete from public.board_strokes where room_id = p_room;
end $$;

-- ───────────────────────── sınıf forumu, öğretmene soru ─────────────────────────

create function public.can_see_post(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posts x where x.id = p and (
    x.user_id = (select auth.uid()) or public.is_staff(x.institution_id) or public.is_app_admin() -- yönetici şikâyetleri inceler
    or (not x.gizli and public.is_member(x.institution_id) and (x.class_id is null or x.class_id = public.my_class(x.institution_id)))))
$$;
create function public.can_see_photo(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posts x where x.photo = p and public.can_see_post(x.id))
      or exists (select 1 from public.replies r where r.photo = p and public.can_see_post(r.post_id))
$$;
create function public.post_json(x public.posts) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', x.id, 'inst', x.institution_id, 'cls', x.class_id, 'kind', x.kind, 'gizli', x.gizli, 'subject', x.subject, 'title', x.title, 'body', x.body,
    'photo', x.photo, 'cozuldu', x.cozuldu, 'sabit', x.sabit, 'n', x.n, 'at', x.created_at, 'son', x.last_at, 'kim', public.kisi(x.user_id),
    'hoca', case when x.hoca is null then null else (select p.name from public.profiles p where p.id = x.hoca) end,
    'sinif', (select c.name from public.classes c where c.id = x.class_id),
    'benim', x.user_id = (select auth.uid()), 'yonet', public.is_staff(x.institution_id),
    'cevapli', exists (select 1 from public.replies r join public.memberships m on m.user_id = r.user_id and m.institution_id = x.institution_id where r.post_id = x.id and m.role <> 'student'))
$$;

-- p_tur: 'forum' (konu ve duyurular), 'soru' (öğretmene sorular). Öğrenci yalnız kendi sınıfını, hoca seçtiği sınıfı görür.
create function public.post_list(p_inst uuid, p_class uuid default null, p_tur text default 'forum', p_once timestamptz default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_staff boolean := public.is_staff(p_inst); v_cls uuid := p_class;
begin
  if not public.is_member(p_inst) then raise exception 'Bu dershanenin üyesi değilsin.'; end if;
  if not v_staff then v_cls := public.my_class(p_inst); end if;
  return coalesce((select jsonb_agg(public.post_json(x) order by x.sabit desc, x.last_at desc) from (
    select * from public.posts q
     where q.institution_id = p_inst
       and (case when p_tur = 'soru' then q.kind = 'soru' else q.kind in ('konu', 'duyuru') end)
       and (v_staff or q.user_id = v_me or not q.gizli)
       and (q.class_id is null or q.class_id = v_cls or (v_staff and v_cls is null))
       and (p_once is null or q.last_at < p_once)
     order by (q.sabit and p_once is null) desc, q.last_at desc limit 30) x), '[]'::jsonb);
end $$;
create function public.post_get(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare x public.posts;
begin
  if not public.can_see_post(p_id) then raise exception 'Bu gönderi bulunamadı.'; end if;
  select * into x from public.posts where id = p_id;
  return public.post_json(x) || jsonb_build_object('cevaplar', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'body', r.body, 'photo', r.photo, 'dogru', r.dogru, 'at', r.created_at,
      'kim', public.kisi(r.user_id), 'benim', r.user_id = (select auth.uid()),
      'hoca', exists (select 1 from public.memberships m where m.institution_id = x.institution_id and m.user_id = r.user_id and m.role <> 'student')) order by r.created_at)
    from public.replies r where r.post_id = p_id), '[]'::jsonb));
end $$;
create function public.foto_benim(p text) returns boolean
language sql stable security definer set search_path = '' as $$ select p is null or p like (select auth.uid())::text || '/%' $$;

create function public.post_add(p_inst uuid, p_class uuid, p_kind text, p_title text, p_body text default '', p_subject text default '', p_gizli boolean default false, p_photo text default null, p_hoca uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_staff boolean := public.is_staff(p_inst); v_cls uuid := p_class; v_id uuid; v_ben text; r record;
begin
  perform public.ozellik_gerek('forum');
  if not public.is_member(p_inst) then raise exception 'Bu dershanenin üyesi değilsin.'; end if;
  if not v_staff then
    v_cls := public.my_class(p_inst);
    if v_cls is null then raise exception 'Önce bir sınıfa katılmalısın.'; end if;
    if p_kind = 'duyuru' then raise exception 'Duyuruyu yalnızca hocalar yazar.'; end if;
  elsif v_cls is not null and not exists (select 1 from public.classes where id = v_cls and institution_id = p_inst) then raise exception 'Sınıf bulunamadı.';
  elsif v_cls is null and p_kind <> 'duyuru' then raise exception 'Bir sınıf seç.'; end if;
  if not public.foto_benim(p_photo) then raise exception 'Fotoğraf eklenemedi.'; end if;
  if p_hoca is not null and not exists (select 1 from public.memberships where institution_id = p_inst and user_id = p_hoca and role <> 'student') then p_hoca := null; end if;
  if (select count(*) from public.posts where user_id = v_me and created_at > now() - interval '1 hour') >= 12 then raise exception 'Bir saatte en çok 12 gönderi yazabilirsin.'; end if;
  insert into public.posts (institution_id, class_id, user_id, hoca, kind, gizli, subject, title, body, photo)
  values (p_inst, v_cls, v_me, case when p_kind = 'soru' then p_hoca end, p_kind, p_kind = 'soru' and p_gizli, left(coalesce(p_subject, ''), 40), btrim(p_title), btrim(coalesce(p_body, '')), p_photo) returning id into v_id;
  select name into v_ben from public.profiles where id = v_me;
  if p_kind = 'soru' then
    for r in select user_id from public.memberships where institution_id = p_inst and role <> 'student' and user_id <> v_me and (p_hoca is null or user_id = p_hoca) limit 40 loop
      perform public.haber('kisi:' || r.user_id, 'soru', jsonb_build_object('id', v_id, 'name', v_ben, 'title', btrim(p_title)));
    end loop;
  elsif p_kind = 'duyuru' then
    for r in select user_id from public.memberships where institution_id = p_inst and role = 'student' and (v_cls is null or class_id = v_cls) limit 300 loop
      perform public.haber('kisi:' || r.user_id, 'duyuru', jsonb_build_object('id', v_id, 'name', v_ben, 'title', btrim(p_title)));
    end loop;
  end if;
  return v_id;
end $$;
create function public.reply_add(p_post uuid, p_body text, p_photo text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); x public.posts; v_ben text;
begin
  perform public.ozellik_gerek('forum');
  if not public.can_see_post(p_post) then raise exception 'Bu gönderi bulunamadı.'; end if;
  if not public.foto_benim(p_photo) then raise exception 'Fotoğraf eklenemedi.'; end if;
  if (select count(*) from public.replies where user_id = v_me and created_at > now() - interval '1 hour') >= 60
     or (select count(*) from public.replies where user_id = v_me and created_at > now() - interval '10 seconds') >= 4 then raise exception 'Çok hızlı yazıyorsun, biraz bekle.'; end if;
  insert into public.replies (post_id, user_id, body, photo) values (p_post, v_me, btrim(coalesce(p_body, '')), p_photo);
  update public.posts set n = n + 1, last_at = now() where id = p_post returning * into x;
  if x.user_id <> v_me then
    select name into v_ben from public.profiles where id = v_me;
    perform public.haber('kisi:' || x.user_id, 'cevap', jsonb_build_object('id', p_post, 'name', v_ben, 'title', x.title));
  end if;
end $$;
-- p_alan: 'cozuldu', 'sabit' (gönderi) ya da 'dogru' (cevap)
create function public.post_mark(p_post uuid, p_alan text, p_deger boolean, p_reply bigint default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); x public.posts; v_staff boolean;
begin
  select * into x from public.posts where id = p_post; if x.id is null then raise exception 'Bu gönderi bulunamadı.'; end if;
  v_staff := public.is_staff(x.institution_id);
  if not v_staff and (x.user_id <> v_me or p_alan = 'sabit') then raise exception 'Bunu yapamazsın.'; end if;
  if p_alan = 'cozuldu' then update public.posts set cozuldu = p_deger where id = p_post;
  elsif p_alan = 'sabit' then update public.posts set sabit = p_deger where id = p_post;
  elsif p_alan = 'dogru' then
    update public.replies set dogru = (id = p_reply and p_deger) where post_id = p_post and (dogru or id = p_reply);
    update public.posts set cozuldu = p_deger where id = p_post;
  else raise exception 'Geçersiz işlem.'; end if;
end $$;
create function public.post_delete(p_post uuid, p_reply bigint default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); x public.posts;
begin
  select * into x from public.posts where id = p_post; if x.id is null then return; end if;
  if p_reply is null then
    if x.user_id <> v_me and not public.is_staff(x.institution_id) then raise exception 'Bunu yapamazsın.'; end if;
    delete from public.posts where id = p_post;
  else
    delete from public.replies r where r.id = p_reply and r.post_id = p_post and (r.user_id = v_me or public.is_staff(x.institution_id));
    if not found then raise exception 'Bunu yapamazsın.'; end if;
    update public.posts set n = (select count(*) from public.replies where post_id = p_post) where id = p_post;
  end if;
end $$;

-- ───────────────────────── şikâyetler ─────────────────────────

create function public.report_add(p_user uuid, p_reason text, p_post uuid default null, p_reply bigint default null, p_match uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  if (select count(*) from public.reports where reporter = v_me and created_at > now() - interval '1 day') >= 20 then raise exception 'Bugün çok fazla şikâyet gönderdin.'; end if;
  if p_match is not null then
    if not exists (select 1 from public.matches where id = p_match and v_me in (a, b) and p_user in (a, b)) then raise exception 'Eşleşme bulunamadı.'; end if;
    insert into public.blocks (user_id, blocked) values (v_me, p_user) on conflict do nothing; -- bir daha eşleşmezler
    update public.matches set ended_at = now() where id = p_match and ended_at is null;
  elsif p_post is not null then
    if not public.can_see_post(p_post) then raise exception 'Bu gönderi bulunamadı.'; end if;
  elsif not public.can_see_profile(p_user) then raise exception 'Kişi bulunamadı.'; end if;
  insert into public.reports (reporter, reported, reason, post_id, reply_id, match_id) values (v_me, p_user, left(coalesce(p_reason, ''), 300), p_post, p_reply, p_match);
end $$;
-- dershanedeki hocalar: sınıf odaları ve forumdan gelenler
create function public.inst_reports(p_inst uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff(p_inst) then raise exception 'Bu işlem için hoca olmalısın.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'reason', r.reason, 'at', r.created_at, 'reporter', (select name from public.profiles where id = r.reporter),
      'reported', (select name from public.profiles where id = r.reported), 'room', o.name, 'post', r.post_id, 'reply', r.reply_id, 'message_id', r.message_id,
      'text', coalesce((select m.body from public.messages m where m.id = r.message_id), (select y.body from public.replies y where y.id = r.reply_id), q.title)) order by r.created_at desc)
    from public.reports r left join public.rooms o on o.id = r.room_id left join public.posts q on q.id = r.post_id
   where r.status = 'open' and ((o.kind = 'class' and o.institution_id = p_inst) or q.institution_id = p_inst)), '[]'::jsonb);
end $$;
create function public.inst_report_close(p_id bigint, p_note text default '') returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.reports r set status = 'closed', closed_at = now(), closed_note = left(coalesce(p_note, ''), 300)
   where r.id = p_id and (exists (select 1 from public.rooms o where o.id = r.room_id and o.kind = 'class' and public.is_staff(o.institution_id))
      or exists (select 1 from public.posts q where q.id = r.post_id and public.is_staff(q.institution_id)));
  if not found then raise exception 'Şikâyet bulunamadı.'; end if;
end $$;

-- ───────────────────────── haftalık sınıf hedefleri ─────────────────────────

create function public.goal_json(p_class uuid, p_week date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'kind', g.kind, 'target', g.target,
      'total', t.v, 'n', t.n, 'of', t.o, 'ben', t.me) order by g.created_at), '[]'::jsonb)
  from public.class_goals g
  cross join lateral (
    select coalesce(sum(z.x), 0) v, count(*) filter (where z.x > 0) n, count(*) o, coalesce(max(z.x) filter (where z.u = (select auth.uid())), 0) me
      from (select m.user_id u, coalesce(case g.kind when 'dk' then w.focus_min when 'soru' then w.questions else w.tasks_done end, 0) x
              from public.memberships m left join public.weekly_stats w on w.user_id = m.user_id and w.week_start = p_week
             where m.class_id = p_class and m.role = 'student') z) t
  where g.class_id = p_class and g.week_start = p_week
$$;
create function public.goal_list(p_class uuid, p_week date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_inst uuid;
begin
  select institution_id into v_inst from public.classes where id = p_class;
  if v_inst is null or not (public.is_staff(v_inst) or public.my_class(v_inst) = p_class) then raise exception 'Sınıf bulunamadı.'; end if;
  return public.goal_json(p_class, p_week);
end $$;
-- hedef 0 ya da boşsa silinir
create function public.goal_set(p_class uuid, p_week date, p_kind text, p_target int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_inst uuid;
begin
  select institution_id into v_inst from public.classes where id = p_class;
  if v_inst is null or not public.is_staff(v_inst) then raise exception 'Bu işlem için hoca olmalısın.'; end if;
  if coalesce(p_target, 0) <= 0 then delete from public.class_goals where class_id = p_class and week_start = p_week and kind = p_kind;
  else
    insert into public.class_goals (class_id, week_start, kind, target, created_by) values (p_class, p_week, p_kind, p_target, v_me)
    on conflict (class_id, week_start, kind) do update set target = excluded.target;
  end if;
  return public.goal_json(p_class, p_week);
end $$;

-- ───────────────────────── canlı mini sınavlar ─────────────────────────

create function public.can_access_quiz(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.live_quizzes q where q.id = p and (
    q.created_by = (select auth.uid())
    or (q.class_id is not null and (public.is_staff(q.institution_id) or public.my_class(q.institution_id) = q.class_id))
    or (q.room_id is not null and public.can_access_room(q.room_id))))
$$;
create function public.lq_yonet(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.live_quizzes q where q.id = p and (q.created_by = (select auth.uid()) or (q.class_id is not null and public.is_staff(q.institution_id))))
$$;
-- cevapları sunucudaki anahtarla karşılaştırır; -1 ya da boş: cevapsız
create function public.lq_puanla(p_quiz uuid, p_user uuid) returns void
language sql security definer set search_path = '' as $$
  update public.live_quiz_results r set d = x.d, y = x.y, b = x.n - x.d - x.y, done_at = coalesce(r.done_at, now()),
      ms = coalesce(r.ms, greatest(0, least(2000000000, extract(epoch from (now() - greatest(r.started_at, q.started_at))) * 1000))::int)
    from public.live_quizzes q, (
      select count(*) filter (where a.v = k.v)::int d, count(*) filter (where a.v >= 0 and a.v <> k.v)::int y, count(*)::int n
        from (select e.v::int v, e.i from public.live_quiz_keys kk cross join lateral jsonb_array_elements_text(kk.key) with ordinality e(v, i) where kk.quiz_id = p_quiz) k
        left join (select e.v::int v, e.i from public.live_quiz_results rr cross join lateral jsonb_array_elements_text(rr.ans) with ordinality e(v, i) where rr.quiz_id = p_quiz and rr.user_id = p_user) a on a.i = k.i) x
   where r.quiz_id = p_quiz and r.user_id = p_user and q.id = p_quiz
$$;
-- süresi dolan sınavı kapatır (birkaç saniye geç gelen cevap için pay bırakır)
create function public.lq_kapat(p_quiz uuid, p_zorla boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  update public.live_quizzes set durum = 'bitti', ends_at = least(ends_at, now()) where id = p_quiz and durum = 'acik' and (p_zorla or ends_at + interval '4 seconds' < now());
  if found then
    for r in select user_id from public.live_quiz_results where quiz_id = p_quiz and done_at is null loop perform public.lq_puanla(p_quiz, r.user_id); end loop;
  end if;
end $$;

-- p_qs: [{ id }] uygulamanın soru bankasından ya da [{ q, c: [şıklar] }] hocanın yazdığı soru; p_key: doğru şıklar
create function public.lq_new(p_class uuid, p_room uuid, p_title text, p_qs jsonb, p_key jsonb, p_secs int) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_inst uuid; v_id uuid; v_n int; r record; v_ben text;
begin
  perform public.ozellik_gerek('sinav');
  if p_class is not null then
    select institution_id into v_inst from public.classes where id = p_class;
    if v_inst is null or not public.is_staff(v_inst) then raise exception 'Sınıfa sınavı yalnızca hocalar açar.'; end if;
    p_room := null;
  elsif p_room is null or not public.is_room_mod(p_room) then raise exception 'Odada sınavı yalnızca odayı açan ya da hoca başlatır.'; end if;
  if jsonb_typeof(p_qs) <> 'array' or jsonb_typeof(p_key) <> 'array' then raise exception 'Sorular okunamadı.'; end if;
  v_n := jsonb_array_length(p_qs);
  if v_n not between 1 and 40 or jsonb_array_length(p_key) <> v_n then raise exception '1 ile 40 arasında soru seç.'; end if;
  if exists (select 1 from jsonb_array_elements_text(p_key) k where k !~ '^[0-4]$') then raise exception 'Her sorunun doğru şıkkını işaretle.'; end if;
  if (select count(*) from public.live_quizzes where created_by = v_me and created_at > now() - interval '1 hour') >= 20 then raise exception 'Çok fazla sınav açtın, biraz bekle.'; end if;
  insert into public.live_quizzes (institution_id, class_id, room_id, created_by, title, qs, n, secs)
  values (v_inst, p_class, p_room, v_me, btrim(p_title), p_qs, v_n, p_secs) returning id into v_id;
  insert into public.live_quiz_keys (quiz_id, key) values (v_id, p_key);
  if p_class is not null then
    select name into v_ben from public.profiles where id = v_me;
    for r in select user_id from public.memberships where class_id = p_class and role = 'student' limit 300 loop
      perform public.haber('kisi:' || r.user_id, 'sinav', jsonb_build_object('id', v_id, 'title', btrim(p_title), 'name', v_ben));
    end loop;
  end if;
  return v_id;
end $$;
create function public.lq_do(p_id uuid, p_action text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  if not public.lq_yonet(p_id) then raise exception 'Bu sınavı yönetemezsin.'; end if;
  if p_action = 'basla' then
    update public.live_quizzes set durum = 'acik', started_at = now(), ends_at = now() + make_interval(secs => secs) where id = p_id and durum = 'lobi';
  elsif p_action = 'uzat' then
    update public.live_quizzes set ends_at = ends_at + interval '1 minute', secs = secs + 60 where id = p_id and durum = 'acik' and secs <= 10740;
  elsif p_action = 'bitir' then perform public.lq_kapat(p_id, true);
  elsif p_action = 'sil' then delete from public.live_quizzes where id = p_id;
  else raise exception 'Geçersiz işlem.'; end if;
end $$;
create function public.lq_get(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); q public.live_quizzes; r public.live_quiz_results; v_y boolean; v_ok boolean;
begin
  if not public.can_access_quiz(p_id) then raise exception 'Bu sınava erişimin yok.'; end if;
  perform public.lq_kapat(p_id);
  select * into q from public.live_quizzes where id = p_id; v_y := public.lq_yonet(p_id);
  select * into r from public.live_quiz_results where quiz_id = p_id and user_id = v_me;
  v_ok := q.durum = 'bitti' or (v_y and (q.class_id is not null or r.done_at is not null)); -- odada kuran kişi de çözer: bitirmeden anahtar gitmez
  return jsonb_build_object('id', q.id, 'title', q.title, 'n', q.n, 'secs', q.secs, 'durum', q.durum, 'cls', q.class_id, 'inst', q.institution_id, 'room', q.room_id,
    'kalan', case when q.durum = 'acik' then greatest(0, extract(epoch from (q.ends_at - now()))) end, 'at', q.created_at, 'kuran', (select name from public.profiles where id = q.created_by),
    'sinif', (select name from public.classes where id = q.class_id), 'yonet', v_y,
    'qs', case when q.durum <> 'lobi' or v_y then q.qs end,
    'key', case when v_ok then (select k.key from public.live_quiz_keys k where k.quiz_id = p_id) end,
    'ben', case when r.user_id is null then null else jsonb_build_object('ans', r.ans, 'bitti', r.done_at is not null, 'd', r.d, 'y', r.y, 'b', r.b, 'ms', r.ms) end);
end $$;
create function public.lq_answer(p_id uuid, p_ans jsonb, p_done boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); q public.live_quizzes; r public.live_quiz_results;
begin
  if not public.can_access_quiz(p_id) then raise exception 'Bu sınava erişimin yok.'; end if;
  perform public.lq_kapat(p_id);
  select * into q from public.live_quizzes where id = p_id;
  if q.durum <> 'acik' then raise exception '%', case when q.durum = 'lobi' then 'Sınav henüz başlamadı.' else 'Süre doldu.' end; end if;
  if jsonb_typeof(p_ans) <> 'array' or jsonb_array_length(p_ans) > q.n or exists (select 1 from jsonb_array_elements_text(p_ans) a where a is not null and a !~ '^(-1|[0-4])$') then raise exception 'Cevaplar okunamadı.'; end if;
  insert into public.live_quiz_results as z (quiz_id, user_id, ans) values (p_id, v_me, p_ans)
  on conflict (quiz_id, user_id) do update set ans = excluded.ans where z.done_at is null;
  if p_done then perform public.lq_puanla(p_id, v_me); end if;
  select * into r from public.live_quiz_results where quiz_id = p_id and user_id = v_me;
  return jsonb_build_object('bitti', r.done_at is not null, 'd', r.d, 'y', r.y, 'b', r.b, 'ms', r.ms);
end $$;
-- sınav sürerken yalnız yöneten puanları görür; bitince katılan herkes
create function public.lq_board(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q public.live_quizzes; v_ac boolean;
begin
  if not public.can_access_quiz(p_id) then raise exception 'Bu sınava erişimin yok.'; end if;
  perform public.lq_kapat(p_id);
  select * into q from public.live_quizzes where id = p_id;
  v_ac := q.durum = 'bitti' or (public.lq_yonet(p_id) and (q.class_id is not null or exists (select 1 from public.live_quiz_results x where x.quiz_id = p_id and x.user_id = (select auth.uid()) and x.done_at is not null)));
  return jsonb_build_object('durum', q.durum, 'kalan', case when q.durum = 'acik' then greatest(0, extract(epoch from (q.ends_at - now()))) end,
    'of', case when q.class_id is not null then (select count(*) from public.memberships where class_id = q.class_id and role = 'student') end,
    'list', coalesce((select jsonb_agg(public.kisi(r.user_id) || jsonb_build_object('i', (select count(*) from jsonb_array_elements_text(r.ans) a where a ~ '^[0-4]$'), 'bitti', r.done_at is not null,
        'd', case when v_ac then r.d end, 'y', case when v_ac then r.y end, 'b', case when v_ac then r.b end, 'ms', case when v_ac then r.ms end, 'ans', case when v_ac and public.lq_yonet(p_id) then r.ans end)
      order by r.d desc nulls last, r.y nulls last, r.ms) from public.live_quiz_results r where r.quiz_id = p_id), '[]'::jsonb));
end $$;
create function public.lq_list(p_class uuid default null, p_room uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); r record;
begin
  for r in select id from public.live_quizzes where durum = 'acik' and (class_id = p_class or room_id = p_room) loop perform public.lq_kapat(r.id); end loop;
  return coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'title', q.title, 'n', q.n, 'secs', q.secs, 'durum', q.durum, 'at', q.created_at, 'kuran', (select name from public.profiles where id = q.created_by),
      'katilan', (select count(*) from public.live_quiz_results x where x.quiz_id = q.id), 'ort', (select round(avg(x.d), 1) from public.live_quiz_results x where x.quiz_id = q.id and x.done_at is not null),
      'd', (select x.d from public.live_quiz_results x where x.quiz_id = q.id and x.user_id = v_me and (q.durum = 'bitti' or x.done_at is not null)), 'yonet', public.lq_yonet(q.id)) order by q.created_at desc)
    from (select * from public.live_quizzes z where (z.class_id = p_class or z.room_id = p_room) and public.can_access_quiz(z.id) order by z.created_at desc limit 20) q), '[]'::jsonb);
end $$;

-- ───────────────────────── gelen kutusu ─────────────────────────

-- uygulama açılınca, öne gelince ve canlı haber düşünce sorulur
create function public.inbox(p_since timestamptz default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := (select auth.uid()); v_son timestamptz := coalesce(p_since, now() - interval '7 days');
begin
  if v_me is null then return null; end if;
  return jsonb_build_object(
    'istek', (select count(*) from public.friends f where v_me in (f.a, f.b) and not f.ok and f.isteyen <> v_me),
    'ping', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'kind', p.kind, 'ref', p.ref, 'title', p.title, 'at', p.created_at, 'kim', public.kisi(p.from_id)) order by p.id desc)
        from (select * from public.pings where to_id = v_me and not seen and created_at > now() - interval '6 hours' order by id desc limit 5) p), '[]'::jsonb),
    -- 'top' gönderinin toplam cevabı: okunan sayıyı cihaz tutar, farkı yeni sayar
    'cevap', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'title', z.title, 'n', z.c, 'top', z.n)) from (select q.id, q.title, q.n, count(*) c from public.replies r join public.posts q on q.id = r.post_id
        where q.user_id = v_me and r.user_id <> v_me and r.created_at > now() - interval '14 days' group by q.id, q.title, q.n order by max(r.created_at) desc limit 20) z), '[]'::jsonb),
    'soru', (select count(*) from public.posts q join public.memberships m on m.institution_id = q.institution_id and m.user_id = v_me and m.role <> 'student'
        where q.kind = 'soru' and not q.cozuldu and q.n = 0 and (q.hoca is null or q.hoca = v_me)),
    'forum', (select count(*) from public.posts q join public.memberships m on m.institution_id = q.institution_id and m.user_id = v_me
        where q.kind <> 'soru' and q.user_id <> v_me and q.created_at > v_son and (q.class_id is null or q.class_id = m.class_id or m.role <> 'student')),
    'sinav', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'title', q.title, 'durum', q.durum, 'n', q.n)) from public.live_quizzes q join public.memberships m on m.class_id = q.class_id and m.user_id = v_me and m.role = 'student'
        where (q.durum = 'lobi' and q.created_at > now() - interval '3 hours') or (q.durum = 'acik' and q.ends_at > now())), '[]'::jsonb));
end $$;

-- öğrencinin sınıflarının bu haftaki hedefleri (Bugün sayfası)
create function public.my_goals(p_week date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('cls', c.id, 'inst', c.institution_id, 'name', c.name, 'goals', public.goal_json(c.id, p_week))), '[]'::jsonb)
    from public.memberships m join public.classes c on c.id = m.class_id
   where m.user_id = (select auth.uid()) and exists (select 1 from public.class_goals g where g.class_id = c.id and g.week_start = p_week)
$$;

-- ───────────────────────── var olanların genişletilmesi ─────────────────────────

-- arkadaşlar birbirinin profilini görür
create or replace function public.can_see_profile(pid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select pid = (select auth.uid())
    or exists (select 1 from public.memberships a join public.memberships b on a.institution_id = b.institution_id
               where a.user_id = (select auth.uid()) and b.user_id = pid)
    or exists (select 1 from public.room_members a join public.room_members b on a.room_id = b.room_id
               where a.user_id = (select auth.uid()) and b.user_id = pid)
    or public.arkadas_mi((select auth.uid()), pid)
$$;

-- haftalık sıralama: arkadaşlar ve maskot görünüşü eklendi (eski uygulama sürümü fazladan sütunları yok sayar)
drop function public.leaderboard(date);
create function public.leaderboard(p_week date) returns table (user_id uuid, name text, focus_min int, tasks_done int, streak int, me boolean, in_class boolean, in_room boolean, in_friend boolean, look jsonb, questions int)
language sql stable security definer set search_path = '' as $$
  with peers as (
    select b.user_id, true as c, false as r, false as f
      from public.memberships a join public.memberships b
        on a.institution_id = b.institution_id and a.class_id is not null and b.class_id = a.class_id and b.role = 'student'
     where a.user_id = (select auth.uid()) and a.role = 'student'
    union all
    select m2.user_id, false, true, false
      from public.room_members m1 join public.rooms r on r.id = m1.room_id and r.kind = 'private'
      join public.room_members m2 on m2.room_id = m1.room_id and not m2.banned
     where m1.user_id = (select auth.uid()) and not m1.banned
    union all
    select case when f.a = (select auth.uid()) then f.b else f.a end, false, false, true
      from public.friends f where f.ok and (select auth.uid()) in (f.a, f.b)
    union all
    select (select auth.uid()), false, false, false
  ), p as (
    select peers.user_id, bool_or(c) as c, bool_or(r) as r, bool_or(f) as f from peers group by peers.user_id
  )
  select p.user_id, pr.name, coalesce(ws.focus_min, 0), coalesce(ws.tasks_done, 0), coalesce(ws.streak, 0),
         p.user_id = (select auth.uid()), p.c, p.r, p.f, pr.look, coalesce(ws.questions, 0)
    from p join public.profiles pr on pr.id = p.user_id
    left join public.weekly_stats ws on ws.user_id = p.user_id and ws.week_start = p_week
   where (select auth.uid()) is not null
     and (p.user_id = (select auth.uid()) or (not pr.rank_hidden and pr.kind = 'student'))
   order by coalesce(ws.focus_min, 0) desc, pr.name
   limit 100
$$;

-- engellenen hesap, oturumu kapanana kadar da yazamaz; özellik kapalıysa oda sohbeti durur
create or replace function public.message_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.ben();
  perform public.ozellik_gerek('oda');
  if (select count(*) from public.messages
      where user_id = new.user_id and created_at > now() - interval '10 seconds') >= 8 then
    raise exception 'Çok hızlı yazıyorsun, biraz bekle.' using errcode = 'P0001';
  end if;
  update public.rooms set last_active = now() where id = new.room_id;
  return new;
end $$;

-- günlük yapay zekâ hakkı panelden değişir; yapay zekâ kapatılırsa hak sıfır sayılır
create or replace function public.ai_limit() returns int
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.app_flags where key = 'ai' and not acik) then 0 when public.is_app_admin() then 1000
    else coalesce((select deger from public.app_ayar where key = 'ai_limit'), 60) end
$$;

-- ───────────────────────── yönetici ─────────────────────────

create function public.yonetici() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_app_admin() then raise exception 'Yetkin yok.'; end if;
  return (select auth.uid());
end $$;

-- grafikler: günlük üye ve mesaj, haftalık çalışma, yapay zekâ, dağılımlar
create function public.admin_stats(p_days int default 30) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v int := greatest(7, least(coalesce(p_days, 30), 90)); v_b date := (now() at time zone 'Europe/Istanbul')::date;
begin
  perform public.yonetici();
  return jsonb_build_object(
    'aktif1', (select count(*) from public.user_state where updated_at > now() - interval '1 day'),
    'aktif7', (select count(*) from public.user_state where updated_at > now() - interval '7 days'),
    'aktif30', (select count(*) from public.user_state where updated_at > now() - interval '30 days'),
    'arkadaslik', (select count(*) from public.friends where ok), 'gonderi', (select count(*) from public.posts), 'sinav', (select count(*) from public.live_quizzes),
    'eslesme', (select count(*) from public.matches), 'duello', (select count(*) from public.duels), 'satranc', (select count(*) from public.chess_games),
    'hata7', (select count(*) from public.client_logs where at > now() - interval '7 days'), 'soruhata', (select count(distinct qid) from public.q_reports where acik),
    'gun', (select jsonb_agg(jsonb_build_object('d', g.d, 'uye', (select count(*) from auth.users u where (u.created_at at time zone 'Europe/Istanbul')::date = g.d),
          'mesaj', (select count(*) from public.messages m where (m.created_at at time zone 'Europe/Istanbul')::date = g.d),
          'ai', coalesce((select sum(a.used) from public.ai_usage a where a.day = g.d), 0)) order by g.d)
        from (select (v_b - x)::date d from generate_series(0, v - 1) x) g),
    'hafta', (select jsonb_agg(z order by z->>'w') from (select jsonb_build_object('w', w.week_start, 'n', count(*) filter (where w.focus_min > 0 or w.tasks_done > 0), 'dk', sum(w.focus_min), 'gorev', sum(w.tasks_done), 'soru', sum(w.questions)) z
        from public.weekly_stats w where w.week_start > v_b - 70 group by w.week_start) t),
    'sinif', (select jsonb_object_agg(k, c) from (select case when kind = 'teacher' then 'hoca' when grade = '' then 'seçilmedi' else grade end k, count(*) c from public.profiles group by 1) t),
    'alan', (select jsonb_object_agg(track, c) from (select track, count(*) c from public.profiles where kind = 'student' group by 1) t));
end $$;

create function public.admin_users(p_q text default '', p_f text default 'hepsi', p_off int default 0) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_q text := '%' || replace(replace(public.sade(btrim(coalesce(p_q, ''))), '%', ''), '_', '\_') || '%';
begin
  perform public.yonetici();
  return (with l as (
    select u.id, u.email, u.created_at, u.last_sign_in_at, u.banned_until, u.raw_app_meta_data->'providers' prov, p.name, p.kind, p.branch, p.grade, p.track, s.updated_at son
      from auth.users u left join public.profiles p on p.id = u.id left join public.user_state s on s.user_id = u.id
     where (v_q = '%%' or public.sade(u.email) like v_q or public.sade(p.name) like v_q or u.id::text like v_q)
       and case p_f when 'hoca' then p.kind = 'teacher' when 'ogrenci' then p.kind = 'student' when 'engelli' then u.banned_until > now()
            when 'yonetici' then exists (select 1 from public.app_admins a where a.user_id = u.id) when 'yeni' then u.created_at > now() - interval '7 days'
            when 'aktif' then s.updated_at > now() - interval '1 day' when 'pasif' then coalesce(s.updated_at, u.created_at) < now() - interval '30 days' else true end)
    select jsonb_build_object('n', (select count(*) from l), 'list', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'email', x.email, 'name', x.name, 'kind', x.kind, 'branch', x.branch, 'grade', x.grade, 'track', x.track,
        'created_at', x.created_at, 'last', x.last_sign_in_at, 'son', x.son, 'banned', coalesce(x.banned_until > now(), false), 'providers', x.prov, 'admin', exists (select 1 from public.app_admins a where a.user_id = x.id),
        'school_names', (select coalesce(jsonb_agg(i.name || coalesce(' / ' || c.name, '')), '[]'::jsonb) from public.memberships m join public.institutions i on i.id = m.institution_id left join public.classes c on c.id = m.class_id where m.user_id = x.id)) order by x.created_at desc)
      from (select * from l order by created_at desc offset greatest(0, coalesce(p_off, 0)) limit 40) x), '[]'::jsonb)));
end $$;

-- bir kişinin ayrıntısı. Notları, görevleri ve sohbetleri buraya gelmez; yalnız sayıları.
create function public.admin_user(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.yonetici();
  return (select jsonb_build_object('id', u.id, 'email', u.email, 'created_at', u.created_at, 'last', u.last_sign_in_at, 'banned_until', case when u.banned_until > now() then u.banned_until end,
      'onayli', u.email_confirmed_at is not null, 'providers', u.raw_app_meta_data->'providers', 'admin', exists (select 1 from public.app_admins a where a.user_id = u.id),
      'profil', (select to_jsonb(p) from public.profiles p where p.id = u.id),
      'veri', (select jsonb_build_object('son', s.updated_at, 'kb', round(pg_column_size(s.data) / 1024.0)) from public.user_state s where s.user_id = u.id),
      'okul', coalesce((select jsonb_agg(jsonb_build_object('inst', i.id, 'name', i.name, 'role', m.role, 'cls', c.name)) from public.memberships m join public.institutions i on i.id = m.institution_id left join public.classes c on c.id = m.class_id where m.user_id = u.id), '[]'::jsonb),
      'hafta', coalesce((select jsonb_agg(jsonb_build_object('w', w.week_start, 'dk', w.focus_min, 'gorev', w.tasks_done, 'soru', w.questions) order by w.week_start) from (select * from public.weekly_stats where user_id = u.id order by week_start desc limit 8) w), '[]'::jsonb),
      'sayi', jsonb_build_object('deneme', (select count(*) from public.exams where user_id = u.id), 'not', (select count(*) from public.notes where user_id = u.id), 'mesaj', (select count(*) from public.messages where user_id = u.id),
        'arkadas', (select count(*) from public.friends where u.id in (a, b) and ok), 'gonderi', (select count(*) from public.posts where user_id = u.id), 'oda', (select count(*) from public.rooms where created_by = u.id and not closed),
        'bildirim', (select count(*) from public.push_subs where user_id = u.id), 'ai7', (select coalesce(sum(used), 0) from public.ai_usage where user_id = u.id and day > current_date - 7)),
      'sikayet', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'reason', r.reason, 'at', r.created_at, 'status', r.status, 'kim', (select name from public.profiles where id = r.reporter)) order by r.created_at desc) from (select * from public.reports where reported = u.id order by created_at desc limit 10) r), '[]'::jsonb),
      'gecmis', coalesce((select jsonb_agg(jsonb_build_object('action', l.action, 'at', l.at, 'detail', l.detail) order by l.at desc) from (select * from public.admin_log where target = u.id::text order by at desc limit 10) l), '[]'::jsonb))
    from auth.users u where u.id = p_id);
end $$;

create function public.admin_inst(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.yonetici();
  return (select jsonb_build_object('id', i.id, 'name', i.name, 'created_at', i.created_at, 'kurucu', i.created_by,
      'teacher_code', (select k.code from public.invite_codes k where k.institution_id = i.id and k.role = 'teacher' limit 1),
      'classes', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'code', (select k.code from public.invite_codes k where k.class_id = c.id limit 1)) order by c.name) from public.classes c where c.institution_id = i.id), '[]'::jsonb),
      'members', coalesce((select jsonb_agg(jsonb_build_object('id', m.user_id, 'name', p.name, 'role', m.role, 'cls', m.class_id, 'email', u.email, 'at', m.joined_at) order by case m.role when 'owner' then 0 when 'teacher' then 1 else 2 end, p.name)
        from public.memberships m left join public.profiles p on p.id = m.user_id left join auth.users u on u.id = m.user_id where m.institution_id = i.id), '[]'::jsonb),
      'programs', (select count(*) from public.programs where institution_id = i.id), 'posts', (select count(*) from public.posts where institution_id = i.id))
    from public.institutions i where i.id = p_id);
end $$;

-- p_ne: 'oda_kapali', 'sikayet', 'sikayet_eski', 'duyuru', 'ozellik', 'ayar', 'depo', 'soru', 'gizli', 'banka', 'kayit', 'ai', 'gecmis', 'gonderi'; p_q yalnız 'banka' ve 'gonderi' için arama
create function public.admin_list(p_ne text, p_off int default 0, p_q text default '') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_o int := greatest(0, coalesce(p_off, 0)); v_q text := '%' || replace(replace(public.sade(btrim(coalesce(p_q, ''))), '%', ''), '_', '\_') || '%';
begin
  perform public.yonetici();
  return coalesce(case p_ne
    when 'oda_kapali' then (select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'kind', r.kind, 'code', r.code, 'last_active', r.last_active, 'owner', (select name from public.profiles where id = r.created_by), 'messages', (select count(*) from public.messages m where m.room_id = r.id)) order by r.last_active desc)
      from (select * from public.rooms where closed order by last_active desc offset v_o limit 40) r)
    when 'sikayet' then (select jsonb_agg(public.admin_report(r) order by r.created_at desc) from (select * from public.reports where status = 'open' order by created_at desc offset v_o limit 60) r)
    when 'sikayet_eski' then (select jsonb_agg(public.admin_report(r) order by r.created_at desc) from (select * from public.reports where status = 'closed' order by created_at desc offset v_o limit 40) r)
    when 'duyuru' then (select jsonb_agg(to_jsonb(n) || jsonb_build_object('kime', (select name from public.profiles where id = n.user_id)) order by n.created_at desc) from (select * from public.notices order by created_at desc offset v_o limit 40) n)
    when 'ozellik' then (select jsonb_agg(to_jsonb(f) order by f.key) from public.app_flags f)
    when 'ayar' then (select jsonb_agg(to_jsonb(a) order by a.key) from public.app_ayar a)
    when 'depo' then (with o as (select bucket_id b, name, coalesce((metadata->>'size')::bigint, 0) z, created_at from storage.objects), s as (select * from o where created_at < now() - interval '1 day' and public.dosya_sahipsiz(b, name))
      select jsonb_build_array(jsonb_build_object('db', pg_database_size(current_database()), 'dosya', (select coalesce(sum(z), 0) from o), 'n', (select count(*) from o), 'sn', (select count(*) from s), 'sz', (select coalesce(sum(z), 0) from s),
        's', coalesce((select jsonb_agg(jsonb_build_object('b', b, 'name', name)) from (select * from s limit 500) x), '[]'::jsonb))))
    when 'banka' then (select jsonb_agg(to_jsonb(b) order by b.id desc) from (select x.* from public.quiz_questions x where v_q = '%%' or public.sade(x.q) like v_q or public.sade(x.subject || ' ' || coalesce(x.topic, '')) like v_q order by x.id desc offset v_o limit 40) b)
    when 'soru' then (select jsonb_agg(z order by (z->>'n')::int desc, z->>'son' desc) from (select jsonb_build_object('qid', r.qid, 'src', min(r.src), 'n', count(*), 'son', max(r.created_at), 'q', max(r.q), 'gizli', exists (select 1 from public.q_hidden h where h.qid = r.qid),
        'neden', jsonb_agg(jsonb_build_object('r', r.reason, 'n', r.note, 'kim', (select name from public.profiles where id = r.user_id)) order by r.id desc)) z from public.q_reports r where r.acik group by r.qid order by count(*) desc offset v_o limit 40) t)
    when 'gizli' then (select jsonb_agg(to_jsonb(h) order by h.created_at desc) from public.q_hidden h)
    when 'kayit' then (select jsonb_agg(jsonb_build_object('id', l.id, 'at', l.at, 'kind', l.kind, 'ver', l.ver, 'ua', l.ua, 'data', l.data, 'kim', (select name from public.profiles where id = l.user_id)) order by l.at desc) from (select * from public.client_logs order by at desc offset v_o limit 60) l)
    when 'ai' then (select jsonb_agg(jsonb_build_object('id', a.user_id, 'name', p.name, 'bugun', a.b, 'hafta', a.h) order by a.h desc) from (select user_id, sum(used) filter (where day = (now() at time zone 'Europe/Istanbul')::date) b, sum(used) h from public.ai_usage where day > current_date - 7 group by user_id order by sum(used) desc offset v_o limit 40) a left join public.profiles p on p.id = a.user_id)
    when 'gecmis' then (select jsonb_agg(jsonb_build_object('id', l.id, 'action', l.action, 'target', l.target, 'detail', l.detail, 'at', l.at, 'admin', (select name from public.profiles where id = l.admin),
        'kime', case when l.target ~ '^[0-9a-f]{8}-[0-9a-f-]{27}$' then coalesce((select name from public.profiles where id = l.target::uuid), (select name from public.institutions where id = l.target::uuid), (select name from public.classes where id = l.target::uuid), (select name from public.rooms where id = l.target::uuid)) end) order by l.at desc) from (select * from public.admin_log order by at desc offset v_o limit 60) l)
    when 'gonderi' then (select jsonb_agg(jsonb_build_object('id', q.id, 'title', q.title, 'body', left(q.body, 200), 'kind', q.kind, 'n', q.n, 'at', q.created_at, 'kim', (select name from public.profiles where id = q.user_id), 'okul', (select name from public.institutions where id = q.institution_id), 'photo', q.photo is not null, 'gizli', q.gizli) order by q.created_at desc) from (select * from public.posts where v_q = '%%' or public.sade(title || ' ' || body) like v_q order by created_at desc offset v_o limit 40) q)
    end, '[]'::jsonb);
end $$;
create function public.admin_report(r public.reports) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'reason', r.reason, 'created_at', r.created_at, 'status', r.status, 'closed_note', r.closed_note, 'closed_at', r.closed_at,
    'nereden', case when r.match_id is not null then 'eslesme' when r.post_id is not null or r.reply_id is not null then 'forum' when r.room_id is not null then 'oda' else 'arkadas' end,
    'room', (select x.name from public.rooms x where x.id = r.room_id), 'room_id', r.room_id, 'post_id', r.post_id, 'reply_id', r.reply_id, 'message_id', r.message_id,
    'reporter', (select p.name from public.profiles p where p.id = r.reporter), 'reported', (select p.name from public.profiles p where p.id = r.reported), 'reported_id', r.reported,
    'message', coalesce((select m.body from public.messages m where m.id = r.message_id), (select y.body from public.replies y where y.id = r.reply_id), (select q.title || case when q.body <> '' then ': ' || q.body else '' end from public.posts q where q.id = r.post_id)))
$$;

-- bütün yönetici işlemleri; hepsi admin_log'a yazılır
create function public.admin_do(p_action text, p_id text default '', p_data jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.yonetici(); d jsonb := coalesce(p_data, '{}'::jsonb); v_out jsonb := '{}'::jsonb; v_u uuid; v_gun int; v_t text;
begin
  if p_action like 'user_%' or p_action like 'admin_%' then v_u := p_id::uuid; end if;
  if p_action in ('user_ban', 'user_delete', 'admin_drop') and v_u = v_me then raise exception 'Bunu kendi hesabına yapamazsın.'; end if;
  if p_action in ('user_ban', 'user_delete') and exists (select 1 from public.app_admins where user_id = v_u) then raise exception 'Önce bu kişinin yöneticiliğini kaldır.'; end if;

  case p_action
  -- kişiler
  when 'user_edit' then
    update public.profiles set name = left(btrim(coalesce(d->>'name', name)), 40), kind = coalesce(d->>'kind', kind), branch = left(coalesce(d->>'branch', branch), 30), goal = left(coalesce(d->>'goal', goal), 80),
      grade = case when coalesce(d->>'kind', kind) = 'teacher' then '' else coalesce(d->>'grade', grade) end, track = coalesce(d->>'track', track) where id = v_u;
    -- kişinin uygulaması kendi kopyasını geri yazmasın diye kişisel veride de değişir
    update public.user_state set data = jsonb_set(jsonb_set(data, '{profile}', coalesce(data->'profile', '{}'::jsonb)
        || (select jsonb_build_object('name', x.name, 'kind', x.kind, 'branch', x.branch, 'grade', x.grade, 'track', upper(x.track)) from public.profiles x where x.id = v_u)),
        '{mtime}', to_jsonb(floor(extract(epoch from clock_timestamp()) * 1000))) where user_id = v_u and data ? 'profile';
  when 'user_ban' then
    v_gun := coalesce((d->>'gun')::int, 0);
    update auth.users set banned_until = now() + case when v_gun > 0 then make_interval(days => v_gun) else interval '100 years' end where id = v_u;
    delete from auth.refresh_tokens where user_id = v_u::text; delete from public.match_queue where user_id = v_u; delete from public.study_status where user_id = v_u;
  when 'user_unban' then update auth.users set banned_until = null where id = v_u;
  when 'user_signout' then delete from auth.refresh_tokens where user_id = v_u::text; delete from auth.sessions where user_id = v_u;
  when 'user_delete' then
    select email into v_t from auth.users where id = v_u; d := d || jsonb_build_object('email', v_t);
    delete from auth.users where id = v_u;
  when 'user_ai' then delete from public.ai_usage where user_id = v_u and day = (now() at time zone 'Europe/Istanbul')::date;
  when 'user_msg' then
    insert into public.notices (title, body, link, tur, user_id, created_by, ends_at) values (d->>'title', coalesce(d->>'body', ''), coalesce(d->>'link', ''), 'bilgi', v_u, v_me, now() + interval '30 days');
    perform public.haber('kisi:' || v_u, 'mesaj', jsonb_build_object('title', d->>'title'));
  when 'admin_add' then insert into public.app_admins (user_id) values (v_u) on conflict do nothing;
  when 'admin_drop' then delete from public.app_admins where user_id = v_u;
  -- dershaneler
  when 'inst_rename' then update public.institutions set name = btrim(d->>'name') where id = p_id::uuid;
  when 'inst_owner' then
    if not exists (select 1 from public.memberships where institution_id = p_id::uuid and user_id = (d->>'user')::uuid) then raise exception 'Bu kişi dershanede değil.'; end if;
    update public.memberships set role = 'teacher' where institution_id = p_id::uuid and role = 'owner';
    update public.memberships set role = 'owner', class_id = null where institution_id = p_id::uuid and user_id = (d->>'user')::uuid;
    update public.institutions set created_by = (d->>'user')::uuid where id = p_id::uuid;
  when 'inst_delete' then delete from public.institutions where id = p_id::uuid;
  when 'class_add' then
    insert into public.classes (institution_id, name) values (p_id::uuid, btrim(d->>'name')) returning id into v_u;
    insert into public.invite_codes (code, institution_id, class_id, role) values (public.gen_code(6), p_id::uuid, v_u, 'student');
  when 'class_rename' then update public.classes set name = btrim(d->>'name') where id = p_id::uuid;
  when 'class_delete' then delete from public.classes where id = p_id::uuid;
  when 'member_role' then
    if d->>'role' not in ('teacher', 'student') then raise exception 'Geçersiz rol.'; end if;
    if d->>'role' = 'student' and not exists (select 1 from public.classes where id = (d->>'cls')::uuid and institution_id = p_id::uuid) then raise exception 'Öğrenci için bir sınıf seç.'; end if;
    update public.memberships set role = d->>'role', class_id = case when d->>'role' = 'student' then (d->>'cls')::uuid end where institution_id = p_id::uuid and user_id = (d->>'user')::uuid and role <> 'owner';
    if not found then raise exception 'Kurucunun rolü buradan değişmez; önce kuruculuğu başkasına ver.'; end if;
  when 'member_remove' then
    delete from public.memberships where institution_id = p_id::uuid and user_id = (d->>'user')::uuid and role <> 'owner';
    if not found then raise exception 'Kurucu çıkarılamaz; önce kuruculuğu başkasına ver.'; end if;
  -- odalar, mesajlar, forum
  when 'room_rename' then update public.rooms set name = btrim(d->>'name') where id = p_id::uuid;
  when 'room_close' then update public.rooms set closed = true where id = p_id::uuid; perform public.haber('room:' || p_id, 'closed', '{}'::jsonb);
  when 'room_open' then update public.rooms set closed = false, last_active = now() where id = p_id::uuid;
  when 'room_delete' then delete from public.rooms where id = p_id::uuid; perform public.haber('room:' || p_id, 'closed', '{}'::jsonb);
  when 'room_clear' then delete from public.messages where room_id = p_id::uuid; delete from public.board_strokes where room_id = p_id::uuid;
  when 'message_delete' then delete from public.messages where id = p_id::bigint;
  when 'post_delete' then delete from public.posts where id = p_id::uuid;
  when 'reply_delete' then
    update public.posts set n = greatest(0, n - 1) where id = (select post_id from public.replies where id = p_id::bigint); delete from public.replies where id = p_id::bigint;
  when 'report_close' then update public.reports set status = 'closed', closed_at = now(), closed_note = left(coalesce(d->>'note', ''), 300) where id = p_id::bigint;
  when 'report_open' then update public.reports set status = 'open', closed_at = null where id = p_id::bigint;
  -- duyuru, özellik, soru, kayıt
  when 'notice_save' then
    if coalesce(p_id, '') = '' then
      insert into public.notices (title, body, link, hedef, tur, starts_at, ends_at, created_by)
      values (btrim(d->>'title'), coalesce(d->>'body', ''), coalesce(d->>'link', ''), coalesce(d->>'hedef', 'herkes'), coalesce(d->>'tur', 'bilgi'), coalesce((d->>'starts_at')::timestamptz, now()), (d->>'ends_at')::timestamptz, v_me);
    else update public.notices set title = btrim(d->>'title'), body = coalesce(d->>'body', ''), link = coalesce(d->>'link', ''), hedef = coalesce(d->>'hedef', 'herkes'), tur = coalesce(d->>'tur', 'bilgi'),
      starts_at = coalesce((d->>'starts_at')::timestamptz, starts_at), ends_at = (d->>'ends_at')::timestamptz where id = p_id::uuid; end if;
  when 'notice_delete' then delete from public.notices where id = p_id::uuid;
  when 'flag_set' then insert into public.app_flags (key, acik, note) values (p_id, (d->>'acik')::boolean, left(coalesce(d->>'note', ''), 200)) on conflict (key) do update set acik = excluded.acik, note = excluded.note, updated_at = now();
  when 'q_hide' then
    if p_id ~ '^s:[0-9]+$' then update public.quiz_questions set active = false where id = substr(p_id, 3)::int; end if; -- günün sorusu ve düello bankası
    insert into public.q_hidden (qid, reason) values (p_id, left(coalesce(d->>'neden', ''), 200)) on conflict (qid) do nothing; update public.q_reports set acik = false where qid = p_id;
  when 'q_show' then
    if p_id ~ '^s:[0-9]+$' then update public.quiz_questions set active = true where id = substr(p_id, 3)::int; end if;
    delete from public.q_hidden where qid = p_id;
  when 'q_close' then update public.q_reports set acik = false where qid = p_id;
  when 'quiz_save' then -- günün sorusu ve düello bankası
    if (d->>'daily_on')::date <= public.quiz_today() and not exists (select 1 from public.quiz_questions where id::text = p_id and daily_on = (d->>'daily_on')::date) then raise exception 'Bugünün sorusu değişmez; yarın ya da sonrası için bir gün seç.'; end if;
    update public.quiz_questions set daily_on = null where daily_on = (d->>'daily_on')::date and id::text <> coalesce(p_id, '');
    if coalesce(p_id, '') = '' then
      insert into public.quiz_questions (exam, subject, topic, q, choices, answer, expl, daily_on) values (d->>'exam', btrim(d->>'subject'), nullif(btrim(coalesce(d->>'topic', '')), ''), btrim(d->>'q'),
        array(select jsonb_array_elements_text(d->'choices')), (d->>'answer')::smallint, nullif(btrim(coalesce(d->>'expl', '')), ''), (d->>'daily_on')::date) returning id into v_gun;
      v_out := jsonb_build_object('id', v_gun);
    else update public.quiz_questions set exam = d->>'exam', subject = btrim(d->>'subject'), topic = nullif(btrim(coalesce(d->>'topic', '')), ''), q = btrim(d->>'q'),
        choices = array(select jsonb_array_elements_text(d->'choices')), answer = (d->>'answer')::smallint, expl = nullif(btrim(coalesce(d->>'expl', '')), ''), daily_on = (d->>'daily_on')::date where id = p_id::int; end if;
  when 'ayar' then insert into public.app_ayar (key, deger) values (p_id, (d->>'deger')::int) on conflict (key) do update set deger = excluded.deger, updated_at = now();
  when 'log_clear' then delete from public.client_logs where at < now() - make_interval(days => greatest(0, coalesce((d->>'gun')::int, 30)));
  else raise exception 'Bilinmeyen işlem.';
  end case;
  insert into public.admin_log (admin, action, target, detail) values (v_me, p_action, left(coalesce(p_id, ''), 80), case when pg_column_size(d) < 3000 then d else '{}'::jsonb end);
  return v_out;
end $$;

-- eski uygulama sürümlerinin kullandığı ad: aynı işlemlere yönlendirir
create or replace function public.admin_action(p_action text, p_id text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_do(case p_action when 'close_room' then 'room_close' when 'delete_message' then 'message_delete' when 'close_report' then 'report_close'
    when 'delete_institution' then 'inst_delete' when 'ban_user' then 'user_ban' when 'unban_user' then 'user_unban' else p_action end, p_id, '{}'::jsonb);
end $$;

-- ───────────────────────── fotoğraflar ve canlı kanallar ─────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('forum', 'forum', false, 2097152, array['image/jpeg','image/webp','image/png'])
on conflict (id) do nothing;
create policy "forum fotoğrafı: gönderiyi görebilen okur" on storage.objects
  for select to authenticated using (bucket_id = 'forum' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.can_see_photo(name)));
create policy "forum fotoğrafı: kendi klasörüne yükler" on storage.objects
  for insert to authenticated with check (bucket_id = 'forum' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "forum fotoğrafı: kendi klasöründen siler" on storage.objects
  for delete to authenticated using (bucket_id = 'forum' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- hesabı ya da gönderisi silinen fotoğraf depoda kalır; yalnız yönetici temizler (Storage API silmek için okuma izni de ister)
create function public.dosya_sahipsiz(p_b text, p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_app_admin() and p_b in ('notes', 'forum') and (not exists (select 1 from auth.users u where u.id::text = split_part(p, '/', 1))
    or (p_b = 'forum' and not exists (select 1 from public.posts x where x.photo = p) and not exists (select 1 from public.replies x where x.photo = p)))
$$;
create policy "sahipsiz fotoğraf: yönetici görür" on storage.objects for select to authenticated using (public.dosya_sahipsiz(bucket_id, name));
create policy "sahipsiz fotoğraf: yönetici siler" on storage.objects for delete to authenticated using (public.dosya_sahipsiz(bucket_id, name));

-- kisi:<kimlik> yalnız o kişi dinler, yalnız sunucu yazar · sinav:<id> sınava girenler · esles:<id> eşleşen iki kişi
create function public.topic_sosyal(t text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := (select auth.uid()); v_id uuid;
begin
  if v_me is null or t is null or t !~ '^(kisi|sinav|esles):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;
  v_id := split_part(t, ':', 2)::uuid;
  return case split_part(t, ':', 1) when 'kisi' then v_id = v_me when 'sinav' then public.can_access_quiz(v_id)
    else exists (select 1 from public.matches m where m.id = v_id and v_me in (m.a, m.b) and m.ended_at is null) end;
end $$;
create policy "sosyal kanallar: ilgilisi dinler" on realtime.messages for select to authenticated using (
  realtime.messages.extension in ('broadcast', 'presence') and public.topic_sosyal((select realtime.topic())));
create policy "sosyal kanallar: ilgilisi gönderir" on realtime.messages for insert to authenticated with check (
  realtime.messages.extension in ('broadcast', 'presence') and (select realtime.topic()) not like 'kisi:%' and public.topic_sosyal((select realtime.topic())));

-- ───────────────────────── izinler ─────────────────────────

do $$
declare f record;
  -- istemcinin çağırabildikleri; bu listede olmayan yeni fonksiyonlar yalnız sunucu içinden çalışır
  acik text[] := array['app_config','q_report','friend_code','friend_add','friend_answer','friend_remove','friend_unblock','friend_list','status_set','ping_send','ping_seen',
    'dosya_sahipsiz','match_info','match_find','match_cancel','match_timer','match_end','match_like','board_get','board_add','board_del','board_clear','can_see_post','can_see_photo','post_list','post_get','post_add','reply_add',
    'post_mark','post_delete','report_add','inst_reports','inst_report_close','goal_list','goal_set','my_goals','can_access_quiz','lq_new','lq_do','lq_get','lq_answer','lq_board','lq_list','inbox','leaderboard',
    'can_see_profile','admin_stats','admin_users','admin_user','admin_inst','admin_list','admin_do','admin_action','topic_sosyal'];
  ic text[] := array['ben','ozellik','ozellik_gerek','haber','kisi','arkadas_mi','engelli_mi','sinif_no','sade','post_json','foto_benim','goal_json','lq_yonet','lq_puanla','lq_kapat','yonetici','admin_report'];
begin
  for f in select p.oid::regprocedure::text sig, p.proname ad from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any(acik || ic) loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    if f.ad = any(acik) then execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop;
  grant execute on function public.app_config() to anon;
end $$;

commit;
