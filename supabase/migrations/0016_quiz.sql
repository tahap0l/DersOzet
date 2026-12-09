-- Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
-- Günün sorusu ve soru düellosu.
--  - quiz_questions: soru bankası. Doğru cevaplar istemciye yalnızca cevaplandıktan sonra gider;
--    tabloya doğrudan erişim yok, her şey aşağıdaki fonksiyonlarla.
--  - Günün sorusu: Türkiye saatine göre her gün bir soru (daily_on), herkes bir kez cevaplar.
--    Süre sunucuda ölçülür (soru açıldığı andan cevaba kadar).
--  - Düello: 5 soruluk yarış. Kuran hemen oynayabilir, arkadaşı kodla katılıp sonra da oynayabilir.
--    Her soru için süre sunucuda tutulur; doğru cevap 100 puan + hız bonusu (en çok 50).

create table public.quiz_questions (
  id int generated always as identity primary key,
  exam text not null check (exam in ('TYT', 'AYT', 'YDT')),
  subject text not null check (char_length(subject) < 40),
  topic text check (char_length(topic) < 80),
  q text not null check (char_length(q) between 5 and 1200),
  choices text[] not null check (cardinality(choices) = 5),
  answer smallint not null check (answer between 0 and 4),
  expl text check (char_length(expl) < 1200),
  daily_on date unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.quiz_questions enable row level security;

create function public.quiz_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Europe/Istanbul')::date $$;

-- o günün sorusu: takvimde varsa o, yoksa bankadan o güne sabit bir soru
create function public.dq_qid(p_day date) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select id from public.quiz_questions where daily_on = p_day and active),
    (select id from public.quiz_questions where active order by md5(id::text || p_day::text) limit 1))
$$;

create table public.dq_answers (
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  qid int not null references public.quiz_questions on delete cascade,
  started_at timestamptz not null default now(),
  answered_at timestamptz,
  choice smallint check (choice between -1 and 4),
  correct boolean,
  ms int,
  primary key (user_id, day)
);
create index on public.dq_answers (day);
alter table public.dq_answers enable row level security;
create policy "günün sorusu: kendi cevabım" on public.dq_answers for select to authenticated using (user_id = (select auth.uid()));

-- doğru cevap serisi (bugün ya da dün biten)
create function public.dq_streak(p_uid uuid) returns int
language plpgsql stable security definer set search_path = '' as $$
declare d date := public.quiz_today(); n int := 0;
begin
  if not exists (select 1 from public.dq_answers where user_id = p_uid and day = d and correct) then d := d - 1; end if;
  while n < 3650 and exists (select 1 from public.dq_answers where user_id = p_uid and day = d and correct) loop n := n + 1; d := d - 1; end loop;
  return n;
end $$;

-- bugünün durumu (soru metni cevaplamadan gelmez) ve dünün sorusu cevabıyla
create function public.dq_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); d date := public.quiz_today(); q public.quiz_questions; y public.quiz_questions; a public.dq_answers; r jsonb;
begin
  select * into q from public.quiz_questions where id = public.dq_qid(d);
  if me is not null then select * into a from public.dq_answers where user_id = me and day = d; end if;
  r := jsonb_build_object('day', d, 'exam', q.exam, 'subject', q.subject, 'topic', q.topic,
    'started', a.started_at is not null, 'answered', a.answered_at is not null, 'choice', a.choice, 'correct', a.correct, 'ms', a.ms,
    'solvers', (select count(*) from public.dq_answers x where x.day = d and x.answered_at is not null),
    'corrects', (select count(*) from public.dq_answers x where x.day = d and x.correct),
    'streak', case when me is null then 0 else public.dq_streak(me) end);
  if a.answered_at is not null then r := r || jsonb_build_object('q', q.q, 'choices', q.choices, 'answer', q.answer, 'expl', q.expl); end if;
  select * into y from public.quiz_questions where id = public.dq_qid(d - 1);
  if y.id is not null then
    r := r || jsonb_build_object('yesterday', jsonb_build_object('day', d - 1, 'subject', y.subject, 'topic', y.topic, 'q', y.q, 'choices', y.choices, 'answer', y.answer, 'expl', y.expl,
      'solvers', (select count(*) from public.dq_answers x where x.day = d - 1 and x.answered_at is not null),
      'corrects', (select count(*) from public.dq_answers x where x.day = d - 1 and x.correct),
      'mine', (select x.choice from public.dq_answers x where x.user_id = me and x.day = d - 1 and x.answered_at is not null)));
  end if;
  return r;
end $$;

-- soruyu aç: süre şimdi başlar
create function public.dq_start() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); d date := public.quiz_today(); q public.quiz_questions; a public.dq_answers;
begin
  if me is null then raise exception 'Giriş gerekli' using errcode = 'P0001'; end if;
  insert into public.dq_answers (user_id, day, qid) values (me, d, public.dq_qid(d)) on conflict do nothing;
  select * into a from public.dq_answers where user_id = me and day = d;
  select * into q from public.quiz_questions where id = a.qid;
  return jsonb_build_object('day', d, 'exam', q.exam, 'subject', q.subject, 'topic', q.topic, 'q', q.q, 'choices', q.choices,
    'started_at', a.started_at, 'now', now(), 'answered', a.answered_at is not null);
end $$;

-- cevapla (-1: boş bıraktım)
create function public.dq_answer(p_choice int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); d date := public.quiz_today(); q public.quiz_questions; a public.dq_answers; ok boolean; t int;
begin
  if me is null then raise exception 'Giriş gerekli' using errcode = 'P0001'; end if;
  if p_choice is null or p_choice < -1 or p_choice > 4 then raise exception 'Geçersiz cevap.' using errcode = 'P0001'; end if;
  select * into a from public.dq_answers where user_id = me and day = d for update;
  if not found then raise exception 'Önce soruyu aç.' using errcode = 'P0001'; end if;
  if a.answered_at is not null then raise exception 'Bugünün sorusunu zaten cevapladın.' using errcode = 'P0001'; end if;
  select * into q from public.quiz_questions where id = a.qid;
  ok := p_choice = q.answer;
  t := least(extract(epoch from (now() - a.started_at)) * 1000, 86400000)::int;
  update public.dq_answers set answered_at = now(), choice = p_choice, correct = ok, ms = t where user_id = me and day = d;
  return jsonb_build_object('correct', ok, 'answer', q.answer, 'expl', q.expl, 'ms', t, 'streak', public.dq_streak(me),
    'solvers', (select count(*) from public.dq_answers x where x.day = d and x.answered_at is not null),
    'corrects', (select count(*) from public.dq_answers x where x.day = d and x.correct));
end $$;

-- ---------------- düello ----------------
create table public.duels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_by uuid not null references auth.users on delete cascade default auth.uid(),
  p1 uuid references auth.users on delete set null,
  p2 uuid references auth.users on delete set null,
  cat text not null default 'karisik' check (cat in ('karisik', 'mat', 'fen', 'sozel')),
  qids int[] not null check (cardinality(qids) = 5),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'done', 'abandoned')),
  n1 smallint not null default 0, n2 smallint not null default 0,
  s1 int not null default 0, s2 int not null default 0,
  next_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.duels (p1);
create index on public.duels (p2);
create index on public.duels (created_by);
create trigger duels_touch before update on public.duels for each row execute function public.touch_updated_at();
alter table public.duels enable row level security;
create policy "düello: oyuncular görür" on public.duels for select to authenticated using ((select auth.uid()) in (p1, p2, created_by));
alter publication supabase_realtime add table public.duels;

create table public.duel_answers (
  duel_id uuid not null references public.duels on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  idx smallint not null check (idx between 0 and 4),
  asked_at timestamptz not null default now(),
  answered_at timestamptz,
  choice smallint check (choice between -1 and 4),
  correct boolean,
  ms int,
  pts int not null default 0,
  primary key (duel_id, user_id, idx)
);
alter table public.duel_answers enable row level security;
create policy "düello: kendi cevaplarım" on public.duel_answers for select to authenticated using (user_id = (select auth.uid()));

create function public.duel_pick(p_cat text) returns int[]
language sql volatile security definer set search_path = '' as $$
  select array_agg(id) from (
    select id from public.quiz_questions
     where active and (daily_on is null or daily_on < public.quiz_today())
       and case p_cat when 'mat' then subject in ('Matematik', 'Geometri')
                      when 'fen' then subject in ('Fizik', 'Kimya', 'Biyoloji')
                      when 'sozel' then subject in ('Türkçe', 'Tarih', 'Coğrafya', 'Felsefe')
                      else true end
     order by random() limit 5) s
$$;

create function public.duel_new(p_cat text) returns public.duels
language plpgsql security definer set search_path = '' as $$
declare v public.duels; me uuid := (select auth.uid()); c text := coalesce(p_cat, 'karisik'); qs int[];
begin
  if me is null then raise exception 'Giriş gerekli' using errcode = 'P0001'; end if;
  if c not in ('karisik', 'mat', 'fen', 'sozel') then c := 'karisik'; end if;
  if (select count(*) from public.duels where created_by = me and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Çok fazla düello açtın; biraz sonra tekrar dene.' using errcode = 'P0001';
  end if;
  qs := public.duel_pick(c);
  if coalesce(cardinality(qs), 0) < 5 then c := 'karisik'; qs := public.duel_pick(c); end if;
  if coalesce(cardinality(qs), 0) < 5 then raise exception 'Soru bankasında yeterli soru yok.' using errcode = 'P0001'; end if;
  insert into public.duels (code, created_by, p1, cat, qids) values (public.gen_code(6), me, me, c, qs) returning * into v;
  return v;
end $$;

create function public.duel_join(p_code text) returns public.duels
language plpgsql security definer set search_path = '' as $$
declare v public.duels; me uuid := (select auth.uid());
begin
  if me is null then raise exception 'Giriş gerekli' using errcode = 'P0001'; end if;
  select * into v from public.duels where code = upper(trim(p_code)) for update;
  if not found then raise exception 'Bu kodla bir düello bulunamadı.' using errcode = 'P0001'; end if;
  if me in (v.p1, v.p2) then return v; end if;
  if v.status <> 'waiting' or v.p2 is not null then raise exception 'Bu düelloya başka biri katılmış.' using errcode = 'P0001'; end if;
  update public.duels set p2 = me, status = 'active' where id = v.id returning * into v;
  return v;
end $$;

-- sıradaki sorum (süre şimdi başlar); bitirdiysem null
create function public.duel_q(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.duels; me uuid := (select auth.uid()); n int; r public.duel_answers; q public.quiz_questions;
begin
  select * into v from public.duels where id = p_id;
  if not found or me is null or me not in (v.p1, coalesce(v.p2, v.p1)) then raise exception 'Bu düelloda değilsin.' using errcode = 'P0001'; end if;
  if v.status = 'abandoned' then raise exception 'Bu düello iptal edildi.' using errcode = 'P0001'; end if;
  select count(*) into n from public.duel_answers where duel_id = p_id and user_id = me and answered_at is not null;
  if n >= 5 then return null; end if;
  insert into public.duel_answers (duel_id, user_id, idx) values (p_id, me, n) on conflict do nothing;
  select * into r from public.duel_answers where duel_id = p_id and user_id = me and idx = n;
  select * into q from public.quiz_questions where id = v.qids[n + 1];
  return jsonb_build_object('idx', n, 'total', 5, 'exam', q.exam, 'subject', q.subject, 'topic', q.topic, 'q', q.q, 'choices', q.choices,
    'asked_at', r.asked_at, 'now', now());
end $$;

create function public.duel_answer(p_id uuid, p_idx int, p_choice int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.duels; me uuid := (select auth.uid()); r public.duel_answers; q public.quiz_questions; t int; late boolean; ok boolean; p int;
begin
  select * into v from public.duels where id = p_id for update;
  if not found or me is null or me not in (v.p1, coalesce(v.p2, v.p1)) then raise exception 'Bu düelloda değilsin.' using errcode = 'P0001'; end if;
  if p_choice is null or p_choice < -1 or p_choice > 4 then raise exception 'Geçersiz cevap.' using errcode = 'P0001'; end if;
  select * into r from public.duel_answers where duel_id = p_id and user_id = me and idx = p_idx for update;
  if not found then raise exception 'Önce soruyu aç.' using errcode = 'P0001'; end if;
  if r.answered_at is not null then raise exception 'Bu soru cevaplandı.' using errcode = 'P0001'; end if;
  select * into q from public.quiz_questions where id = v.qids[p_idx + 1];
  t := least(extract(epoch from (now() - r.asked_at)) * 1000, 86400000)::int;
  late := t > 22000;
  ok := not late and p_choice = q.answer;
  p := case when ok then 100 + greatest(0, round(50 * (1 - t / 20000.0)))::int else 0 end;
  update public.duel_answers set answered_at = now(), choice = case when late then -1 else p_choice end, correct = ok, ms = t, pts = p
   where duel_id = p_id and user_id = me and idx = p_idx;
  if me = v.p1 then update public.duels set n1 = n1 + 1, s1 = s1 + p where id = p_id returning * into v;
  else update public.duels set n2 = n2 + 1, s2 = s2 + p where id = p_id returning * into v; end if;
  if v.n1 >= 5 and v.n2 >= 5 and v.status = 'active' then update public.duels set status = 'done' where id = p_id returning * into v; end if;
  return jsonb_build_object('correct', ok, 'late', late, 'answer', q.answer, 'expl', q.expl, 'pts', p, 'ms', t, 'n1', v.n1, 'n2', v.n2, 's1', v.s1, 's2', v.s2, 'status', v.status);
end $$;

-- sorular ve cevaplar: rakibin cevabını yalnızca benim de cevapladığım sorularda görürüm
create function public.duel_result(p_id uuid) returns table (idx int, subject text, q text, choices text[], answer int, expl text,
  my_choice int, my_correct boolean, my_ms int, my_pts int, opp_choice int, opp_correct boolean, opp_ms int, opp_pts int)
language sql stable security definer set search_path = '' as $$
  with v as (select * from public.duels d where d.id = p_id and (select auth.uid()) in (d.p1, d.p2)),
  opp as (select case when v.p1 = (select auth.uid()) then v.p2 else v.p1 end as u from v)
  select m.idx::int, q.subject, q.q, q.choices, q.answer::int, q.expl, m.choice::int, m.correct, m.ms, m.pts, o.choice::int, o.correct, o.ms, o.pts
    from v cross join opp
    join public.duel_answers m on m.duel_id = v.id and m.user_id = (select auth.uid()) and m.answered_at is not null
    join public.quiz_questions q on q.id = v.qids[m.idx + 1]
    left join public.duel_answers o on o.duel_id = v.id and o.user_id = opp.u and o.idx = m.idx and o.answered_at is not null
   order by m.idx
$$;

create function public.duel_list() returns table (id uuid, code text, p1 uuid, p2 uuid, p1_name text, p2_name text, cat text, status text,
  n1 int, n2 int, s1 int, s2 int, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select d.id, d.code, d.p1, d.p2, a.name, b.name, d.cat, d.status, d.n1::int, d.n2::int, d.s1, d.s2, d.updated_at
    from public.duels d left join public.profiles a on a.id = d.p1 left join public.profiles b on b.id = d.p2
   where (select auth.uid()) in (d.p1, d.p2, d.created_by) and d.status <> 'abandoned'
   order by (d.status <> 'done') desc, d.updated_at desc
   limit 40
$$;
create function public.duel_names(p_id uuid) returns table (p1_name text, p2_name text)
language sql stable security definer set search_path = '' as $$
  select a.name, b.name from public.duels d left join public.profiles a on a.id = d.p1 left join public.profiles b on b.id = d.p2
   where d.id = p_id and (select auth.uid()) in (d.p1, d.p2, d.created_by)
$$;

-- rövanş: aynı iki oyuncuyla yeni düello (ikinci istek aynı düelloyu döndürür)
create function public.duel_rematch(p_id uuid) returns public.duels
language plpgsql security definer set search_path = '' as $$
declare v public.duels; n public.duels; me uuid := (select auth.uid()); qs int[];
begin
  select * into v from public.duels where id = p_id for update;
  if not found or me is null or me not in (v.p1, v.p2) or v.p2 is null then raise exception 'Bu düelloda değilsin.' using errcode = 'P0001'; end if;
  if v.next_id is not null then select * into n from public.duels where id = v.next_id; return n; end if;
  qs := public.duel_pick(v.cat);
  if coalesce(cardinality(qs), 0) < 5 then qs := public.duel_pick('karisik'); end if;
  insert into public.duels (code, created_by, p1, p2, cat, qids, status) values (public.gen_code(6), me, v.p1, v.p2, v.cat, qs, 'active') returning * into n;
  update public.duels set next_id = n.id where id = p_id;
  return n;
end $$;

create function public.duel_cancel(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.duels set status = 'abandoned' where id = p_id and created_by = (select auth.uid()) and status = 'waiting'
$$;

-- günün sorusu: arkadaşlar (sınıf, özel odalar, satranç ve düello rakipleri)
create function public.dq_board() returns table (user_id uuid, name text, answered boolean, correct boolean, ms int, streak int, me boolean)
language sql stable security definer set search_path = '' as $$
  with peers as (
    select b.user_id from public.memberships a join public.memberships b
        on a.institution_id = b.institution_id and a.class_id is not null and b.class_id = a.class_id and b.role = 'student'
     where a.user_id = (select auth.uid()) and a.role = 'student'
    union
    select m2.user_id from public.room_members m1 join public.rooms r on r.id = m1.room_id and r.kind = 'private'
      join public.room_members m2 on m2.room_id = m1.room_id and not m2.banned
     where m1.user_id = (select auth.uid()) and not m1.banned
    union
    select case when g.white = (select auth.uid()) then g.black else g.white end from public.chess_games g
     where (select auth.uid()) in (g.white, g.black) and g.white is not null and g.black is not null
    union
    select case when d.p1 = (select auth.uid()) then d.p2 else d.p1 end from public.duels d
     where (select auth.uid()) in (d.p1, d.p2) and d.p2 is not null
    union
    select (select auth.uid())
  )
  select p.user_id, pr.name, x.answered_at is not null, coalesce(x.correct, false), x.ms, public.dq_streak(p.user_id), p.user_id = (select auth.uid())
    from peers p join public.profiles pr on pr.id = p.user_id
    left join public.dq_answers x on x.user_id = p.user_id and x.day = public.quiz_today()
   where (select auth.uid()) is not null and p.user_id is not null
     and (p.user_id = (select auth.uid()) or (not pr.rank_hidden and pr.kind = 'student'))
   order by coalesce(x.correct, false) desc, (x.answered_at is not null) desc, x.ms nulls last, pr.name
   limit 60
$$;

revoke execute on function public.dq_qid(date), public.dq_streak(uuid), public.duel_pick(text) from public, anon, authenticated;
revoke execute on function public.dq_status(), public.dq_start(), public.dq_answer(int), public.dq_board(),
  public.duel_new(text), public.duel_join(text), public.duel_q(uuid), public.duel_answer(uuid, int, int), public.duel_result(uuid),
  public.duel_list(), public.duel_names(uuid), public.duel_rematch(uuid), public.duel_cancel(uuid) from public, anon;
grant execute on function public.dq_status(), public.dq_start(), public.dq_answer(int), public.dq_board(),
  public.duel_new(text), public.duel_join(text), public.duel_q(uuid), public.duel_answer(uuid, int, int), public.duel_result(uuid),
  public.duel_list(), public.duel_names(uuid), public.duel_rematch(uuid), public.duel_cancel(uuid) to authenticated;
