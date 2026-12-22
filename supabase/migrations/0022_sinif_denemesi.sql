-- Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
-- Sınıf denemesi: hoca bir ya da birkaç sınıfa TYT, AYT, YDT, tek ders ya da karma deneme açar; herkes aynı anda
-- dijital optiğe işaretler. Süre ve puan sunucudadır. Cevap anahtarı ve sonuçlar, hoca açıklayana kadar öğrencilere
-- gönderilmez. Kitapçık saklanmaz: kâğıttır ya da hocanın verdiği bağlantıdır.
--
-- Tablolara tarayıcıdan doğrudan erişilemez (RLS açık, kural yok); her işlem aşağıdaki fonksiyonlardan geçer.
-- 0021'den sonra bir kez çalıştırılır. Bir hata olursa hiçbir değişiklik kalmaz (tek işlem). Var olan kayıtlara dokunmaz.

begin;

-- ───────────────────────── tablolar ─────────────────────────

create table public.class_exams (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions on delete cascade,
  created_by uuid references auth.users on delete set null,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  tur text not null check (tur in ('TYT', 'AYT-SAY', 'AYT-EA', 'AYT-SOZ', 'AYT', 'YDT', 'OZEL')), -- 'AYT': herkes kendi alanının testlerini çözer
  yapi jsonb not null check (jsonb_typeof(yapi) = 'array' and pg_column_size(yapi) < 4000), -- [[test, [[ders, soru], …]], …] kitapçıktaki sırayla
  n int not null check (n between 3 and 240),
  secs int not null check (secs between 300 and 21600),
  link text not null default '' check (link = '' or (link ~ '^https?://[^\s<>"]+$' and char_length(link) <= 500)),
  note text not null default '' check (char_length(note) <= 300),
  sira boolean not null default false, -- sonuçlar açılınca öğrenciler sıralamayı adlarla görsün
  plan_at timestamptz, -- doluysa o saatte kendiliğinden başlar
  durum text not null default 'hazir' check (durum in ('hazir', 'acik', 'bitti')),
  started_at timestamptz,
  ends_at timestamptz,
  yayin_at timestamptz, -- sonuçların öğrencilere açıldığı an
  created_at timestamptz not null default now()
);
create index on public.class_exams (institution_id, created_at desc);
create index on public.class_exams (created_by);
create table public.class_exam_classes (
  exam_id uuid not null references public.class_exams on delete cascade,
  class_id uuid not null references public.classes on delete cascade,
  primary key (exam_id, class_id)
);
create index on public.class_exam_classes (class_id);
-- cevap anahtarı ayrı durur: 'A'–'E', '*' iptal, '.' girilmemiş
create table public.class_exam_keys (
  exam_id uuid primary key references public.class_exams on delete cascade,
  key text not null default '' check (key ~ '^[A-E*.]*$' and char_length(key) <= 240),
  konu jsonb not null default '{}'::jsonb check (jsonb_typeof(konu) = 'object' and pg_column_size(konu) < 30000), -- { soru: 'Ders|Konu' }
  ozet jsonb -- sonuçlar açılınca öğrencilere gösterilen adsız sınıf toplamları
);
create table public.class_exam_results (
  exam_id uuid not null references public.class_exams on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  class_id uuid references public.classes on delete set null,
  alan text not null default '' check (char_length(alan) <= 10),
  ans text not null default '' check (ans ~ '^[A-E.-]*$' and char_length(ans) <= 240), -- '.' boş, '-' bu öğrencinin çözmediği test
  sn jsonb check (sn is null or (jsonb_typeof(sn) = 'array' and pg_column_size(sn) < 6000)), -- soru başına saniye
  d int, y int, b int, net numeric(6, 2),
  gec int, -- süre bittikten kaç saniye sonra ulaştı (internet kesilmişse)
  seq bigint not null default 0, -- işaretlerin cihazdan çıktığı an (ms): yolda geciken eski kayıt yenisinin üstüne yazmaz
  started_at timestamptz not null default now(),
  saved_at timestamptz not null default now(),
  done_at timestamptz,
  primary key (exam_id, user_id)
);
create index on public.class_exam_results (user_id);
create index on public.class_exam_results (class_id);

alter table public.class_exams enable row level security;
alter table public.class_exam_classes enable row level security;
alter table public.class_exam_keys enable row level security;
alter table public.class_exam_results enable row level security;
revoke all on public.class_exams, public.class_exam_classes, public.class_exam_keys, public.class_exam_results from anon, authenticated;

-- ───────────────────────── iç yardımcılar (istemci çağıramaz) ─────────────────────────

create function public.ce_yonet(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.class_exams e where e.id = p and public.is_staff(e.institution_id))
$$;
-- saati gelen ya da süresi dolan deneme, biri sayfayı açana kadar tabloda eski hâliyle durur; gerçek hâli budur
create function public.ce_hal(p_durum text, p_plan timestamptz, p_ends timestamptz, p_secs int) returns text
language sql stable set search_path = '' as $$
  select case when p_durum = 'hazir' and p_plan <= now() then case when p_plan + make_interval(secs => p_secs) > now() then 'acik' else 'bitti' end
    when p_durum = 'acik' and p_ends < now() then 'bitti' else p_durum end
$$;
-- işaretleri anahtarla karşılaştırır; iptal ve anahtarı girilmemiş sorular sayılmaz, dört yanlış bir doğruyu götürür
create function public.ce_puanla(p_exam uuid, p_user uuid default null) returns void
language sql security definer set search_path = '' as $$
  update public.class_exam_results r set d = x.d, y = x.y, b = x.b, net = case when x.v then x.d - x.y / 4.0 end
    from (select z.user_id, bool_or(h.k in ('A', 'B', 'C', 'D', 'E')) v,
        count(*) filter (where h.k in ('A', 'B', 'C', 'D', 'E') and h.a = h.k)::int d,
        count(*) filter (where h.k in ('A', 'B', 'C', 'D', 'E') and h.a in ('A', 'B', 'C', 'D', 'E') and h.a <> h.k)::int y,
        count(*) filter (where h.k in ('A', 'B', 'C', 'D', 'E') and h.a = '.')::int b
      from public.class_exam_results z join public.class_exams e on e.id = z.exam_id join public.class_exam_keys kk on kk.exam_id = z.exam_id
      cross join lateral (select substr(z.ans, i, 1) a, substr(kk.key, i, 1) k from generate_series(1, e.n) i) h
      where z.exam_id = p_exam and (p_user is null or z.user_id = p_user) group by z.user_id) x
   where r.exam_id = p_exam and r.user_id = x.user_id
$$;
-- öğrencilere giden toplamlar: soru başına [doğru, yanlış, boş], alana ve sınıfa göre netler (ad yok; hiç işaretlenmemiş kâğıt sayılmaz)
create function public.ce_ozetle(p_exam uuid) returns void
language sql security definer set search_path = '' as $$
  update public.class_exam_keys kk set ozet = jsonb_build_object(
    'q', (select jsonb_agg(jsonb_build_array(z.d, z.y, z.b) order by z.i) from (
        select i, count(*) filter (where substr(r.ans, i, 1) = substr(kk.key, i, 1)) d,
            count(*) filter (where substr(r.ans, i, 1) in ('A', 'B', 'C', 'D', 'E') and substr(r.ans, i, 1) <> substr(kk.key, i, 1)) y, count(*) filter (where substr(r.ans, i, 1) = '.') b
          from public.class_exams e cross join generate_series(1, e.n) i left join public.class_exam_results r on r.exam_id = e.id and r.d + r.y > 0 where e.id = p_exam group by i) z),
    'net', (select jsonb_object_agg(z.alan, z.l) from (select r.alan, jsonb_agg(r.net order by r.net desc) l from public.class_exam_results r where r.exam_id = p_exam and r.net is not null and r.d + r.y > 0 group by r.alan) z),
    'cls', (select jsonb_object_agg(z.k, z.l) from (select r.class_id || '/' || r.alan k, jsonb_agg(r.net order by r.net desc) l from public.class_exam_results r where r.exam_id = p_exam and r.net is not null and r.d + r.y > 0 and r.class_id is not null group by 1) z))
  where kk.exam_id = p_exam
$$;
-- saati gelen denemeyi başlatır, süresi dolanı bitirir (son saniyede gelen işaret için pay bırakır)
create function public.ce_tazele(p_exam uuid, p_zorla boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.class_exams set durum = 'acik', started_at = plan_at, ends_at = plan_at + make_interval(secs => secs) where id = p_exam and durum = 'hazir' and plan_at <= now();
  update public.class_exams set durum = 'bitti', ends_at = least(ends_at, now()) where id = p_exam and durum = 'acik' and (p_zorla or ends_at + interval '5 seconds' < now());
  if found then perform public.ce_puanla(p_exam); end if;
end $$;
-- hocanın yazdığı bilgiler; eksik anahtar var olanı değiştirmez
create function public.ce_plan_oku(p jsonb) returns timestamptz
language plpgsql stable set search_path = '' as $$
declare v timestamptz;
begin
  if nullif(btrim(coalesce(p->>'plan', '')), '') is null then return null; end if;
  begin v := (p->>'plan')::timestamptz; exception when others then raise exception 'Başlangıç saati okunamadı.'; end;
  if v < now() - interval '1 minute' then raise exception 'Başlangıç saati geçmişte kalmış.'; end if;
  if v > now() + interval '120 days' then raise exception 'Başlangıç en çok 120 gün sonrası olabilir.'; end if;
  return v;
end $$;
create function public.ce_link_oku(p text) returns text
language plpgsql immutable set search_path = '' as $$
declare v text := btrim(coalesce(p, ''));
begin
  if v <> '' and (v !~ '^https?://[^\s<>"]+$' or char_length(v) > 500) then raise exception 'Kitapçık bağlantısı https:// ile başlamalı.'; end if;
  return v;
end $$;

-- ───────────────────────── deneme ─────────────────────────

create function public.can_access_exam(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.class_exams e where e.id = p and (public.is_staff(e.institution_id)
    or exists (select 1 from public.class_exam_classes c where c.exam_id = p and c.class_id = public.my_class(e.institution_id))
    or exists (select 1 from public.class_exam_results r where r.exam_id = p and r.user_id = (select auth.uid()))))
$$;

-- p: { tur, title, yapi, secs, plan, link, note, sira }
create function public.ce_new(p_classes uuid[], p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_inst uuid; v_id uuid; v_n int; v_cls uuid[]; v_plan timestamptz; v_ben text; v_title text := btrim(coalesce(p->>'title', '')); r record;
begin
  perform public.ozellik_gerek('deneme');
  select array_agg(distinct x) into v_cls from unnest(p_classes) x where x is not null;
  if v_cls is null or cardinality(v_cls) > 30 then raise exception 'En az bir sınıf seç.'; end if;
  select c.institution_id into v_inst from public.classes c where c.id = v_cls[1];
  if v_inst is null or not public.is_staff(v_inst) then raise exception 'Sınıf denemesini yalnızca hocalar açar.'; end if;
  if (select count(*) from public.classes c where c.id = any(v_cls) and c.institution_id = v_inst) <> cardinality(v_cls) then raise exception 'Seçtiğin sınıflar aynı dershanede olmalı.'; end if;
  if char_length(v_title) not between 1 and 80 then raise exception 'Denemeye bir ad ver.'; end if;
  if coalesce(p->>'tur', '') not in ('TYT', 'AYT-SAY', 'AYT-EA', 'AYT-SOZ', 'AYT', 'YDT', 'OZEL') then raise exception 'Deneme türünü seç.'; end if;
  begin
    select sum((a->>1)::int) into v_n from jsonb_array_elements(p->'yapi') t cross join lateral jsonb_array_elements(t->1) a where (a->>1)::int between 1 and 120 and char_length(a->>0) between 1 and 40 and char_length(t->>0) between 1 and 40;
    if v_n is null or v_n not between 3 and 240 or (select count(*) from jsonb_array_elements(p->'yapi') t cross join lateral jsonb_array_elements(t->1) a where coalesce((a->>1)::int, 0) not between 1 and 120) > 0 then raise exception 'x'; end if;
  exception when others then raise exception 'Denemenin testleri okunamadı.'; end;
  if coalesce(p->>'secs', '') !~ '^\d{3,5}$' or (p->>'secs')::int not between 300 and 21600 then raise exception 'Süre 5 dakika ile 6 saat arasında olmalı.'; end if;
  if (select count(*) from public.class_exams where created_by = v_me and created_at > now() - interval '1 hour') >= 15 then raise exception 'Çok fazla deneme açtın, biraz bekle.'; end if;
  v_plan := public.ce_plan_oku(p);
  insert into public.class_exams (institution_id, created_by, title, tur, yapi, n, secs, link, note, sira, plan_at)
  values (v_inst, v_me, v_title, p->>'tur', p->'yapi', v_n, (p->>'secs')::int, public.ce_link_oku(p->>'link'), left(btrim(coalesce(p->>'note', '')), 300), coalesce(p->>'sira', '') = 'true', v_plan) returning id into v_id;
  insert into public.class_exam_classes (exam_id, class_id) select v_id, x from unnest(v_cls) x;
  insert into public.class_exam_keys (exam_id) values (v_id);
  select name into v_ben from public.profiles where id = v_me;
  for r in select user_id from public.memberships where class_id = any(v_cls) and role = 'student' limit 600 loop
    perform public.haber('kisi:' || r.user_id, 'deneme', jsonb_build_object('ne', 'yeni', 'id', v_id, 'title', v_title, 'name', v_ben, 'plan', v_plan));
  end loop;
  return v_id;
end $$;

create function public.ce_edit(p_id uuid, p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); e public.class_exams; v_title text;
begin
  if not public.ce_yonet(p_id) then raise exception 'Bu denemeyi yönetemezsin.'; end if;
  perform public.ce_tazele(p_id); select * into e from public.class_exams where id = p_id;
  v_title := btrim(coalesce(p->>'title', e.title)); if char_length(v_title) not between 1 and 80 then raise exception 'Denemeye bir ad ver.'; end if;
  if e.durum <> 'hazir' and (p ? 'plan' or p ? 'secs') then raise exception 'Deneme başladı; saati artık değişmez.'; end if;
  if p ? 'secs' and (coalesce(p->>'secs', '') !~ '^\d{3,5}$' or (p->>'secs')::int not between 300 and 21600) then raise exception 'Süre 5 dakika ile 6 saat arasında olmalı.'; end if;
  update public.class_exams set title = v_title, link = case when p ? 'link' then public.ce_link_oku(p->>'link') else link end, note = case when p ? 'note' then left(btrim(coalesce(p->>'note', '')), 300) else note end,
      sira = case when p ? 'sira' then coalesce(p->>'sira', '') = 'true' else sira end, plan_at = case when p ? 'plan' then public.ce_plan_oku(p) else plan_at end, secs = case when p ? 'secs' then (p->>'secs')::int else secs end where id = p_id;
  perform public.haber('deneme:' || p_id, 'durum');
end $$;

-- anahtar denemeden önce, sırasında ya da sonra girilir; düzeltilince bütün netler yeniden hesaplanır
create function public.ce_key(p_id uuid, p_key text, p_konu jsonb default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); e public.class_exams;
begin
  if not public.ce_yonet(p_id) then raise exception 'Bu denemeyi yönetemezsin.'; end if;
  perform public.ce_tazele(p_id); select * into e from public.class_exams where id = p_id;
  if p_key is null or p_key !~ '^[A-E*.]*$' or char_length(p_key) <> e.n then raise exception 'Cevap anahtarı okunamadı.'; end if;
  if p_konu is not null and (jsonb_typeof(p_konu) <> 'object' or pg_column_size(p_konu) >= 30000) then raise exception 'Konular okunamadı.'; end if;
  if e.yayin_at is not null and p_key !~ '[A-E]' then raise exception 'Sonuçlar açıkken anahtar silinemez.'; end if;
  update public.class_exam_keys set key = p_key, konu = coalesce(p_konu, konu) where exam_id = p_id;
  if e.durum = 'bitti' then perform public.ce_puanla(p_id); if e.yayin_at is not null then perform public.ce_ozetle(p_id); perform public.haber('deneme:' || p_id, 'durum'); end if; end if;
end $$;

create function public.ce_do(p_id uuid, p_action text, p_n int default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); e public.class_exams; r record;
begin
  if not public.ce_yonet(p_id) then raise exception 'Bu denemeyi yönetemezsin.'; end if;
  perform public.ce_tazele(p_id); select * into e from public.class_exams where id = p_id;
  if p_action = 'basla' then
    update public.class_exams set durum = 'acik', started_at = now(), ends_at = now() + make_interval(secs => secs) where id = p_id and durum = 'hazir';
    if found then for r in select distinct m.user_id from public.class_exam_classes c join public.memberships m on m.class_id = c.class_id and m.role = 'student' where c.exam_id = p_id limit 600 loop
      perform public.haber('kisi:' || r.user_id, 'deneme', jsonb_build_object('ne', 'basla', 'id', p_id, 'title', e.title)); end loop; end if;
  elsif p_action = 'uzat' then
    if p_n is null or p_n not between 1 and 60 then raise exception 'Geçersiz süre.'; end if;
    update public.class_exams set ends_at = ends_at + make_interval(mins => p_n), secs = secs + p_n * 60 where id = p_id and durum = 'acik' and secs + p_n * 60 <= 21600;
    if not found then raise exception 'Süre uzatılamadı.'; end if;
  elsif p_action = 'bitir' then perform public.ce_tazele(p_id, true);
  elsif p_action = 'yayinla' then
    if e.durum <> 'bitti' then raise exception 'Sonuçlar deneme bitince açılır.'; end if;
    if not exists (select 1 from public.class_exam_keys k where k.exam_id = p_id and k.key ~ '[A-E]') then raise exception 'Önce cevap anahtarını ekle.'; end if;
    perform public.ce_puanla(p_id); perform public.ce_ozetle(p_id);
    update public.class_exams set yayin_at = coalesce(yayin_at, now()) where id = p_id;
    if e.yayin_at is null then for r in select user_id from public.class_exam_results where exam_id = p_id loop
      perform public.haber('kisi:' || r.user_id, 'deneme', jsonb_build_object('ne', 'sonuc', 'id', p_id, 'title', e.title)); end loop; end if;
  elsif p_action = 'gizle' then update public.class_exams set yayin_at = null where id = p_id; update public.class_exam_keys set ozet = null where exam_id = p_id;
  elsif p_action = 'sil' then delete from public.class_exams where id = p_id;
  else raise exception 'Geçersiz işlem.'; end if;
  perform public.haber('deneme:' || p_id, 'durum');
end $$;

create function public.ce_get(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); e public.class_exams; r public.class_exam_results; k public.class_exam_keys; v_y boolean; v_ac boolean; v_cls uuid;
begin
  if not public.can_access_exam(p_id) then raise exception 'Bu denemeye erişimin yok.'; end if;
  perform public.ce_tazele(p_id);
  select * into e from public.class_exams where id = p_id; select * into k from public.class_exam_keys where exam_id = p_id; v_y := public.ce_yonet(p_id);
  select * into r from public.class_exam_results where exam_id = p_id and user_id = v_me; v_ac := v_y or e.yayin_at is not null; v_cls := coalesce(r.class_id, public.my_class(e.institution_id));
  return jsonb_build_object('id', e.id, 'title', e.title, 'tur', e.tur, 'yapi', e.yapi, 'n', e.n, 'secs', e.secs, 'durum', e.durum, 'plan', e.plan_at, 'basla', e.started_at, 'bitis', e.ends_at,
    'kalan', case when e.durum = 'acik' then greatest(0, extract(epoch from (e.ends_at - now()))) end, 'simdi', now(), 'link', case when v_y or e.durum <> 'hazir' then e.link else '' end, 'kit', e.link <> '', 'note', e.note, 'sira', e.sira,
    'yayin', e.yayin_at, 'at', e.created_at, 'kuran', (select name from public.profiles where id = e.created_by), 'inst', e.institution_id, 'cls', v_cls, 'yonet', v_y,
    'siniflar', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name) from public.class_exam_classes x join public.classes c on c.id = x.class_id where x.exam_id = p_id), '[]'::jsonb),
    'key', case when v_ac then k.key end, 'konu', case when v_ac then k.konu end,
    'ben', case when r.user_id is null then null else jsonb_build_object('ans', r.ans, 'alan', r.alan, 'sn', r.sn, 'bitti', r.done_at is not null, 'bas', r.started_at, 'gec', r.gec, 'seq', r.seq,
        'd', case when v_ac then r.d end, 'y', case when v_ac then r.y end, 'b', case when v_ac then r.b end, 'net', case when v_ac then r.net end) end,
    'ozet', case when not v_y and e.yayin_at is not null then jsonb_build_object('q', k.ozet->'q', 'net', k.ozet->'net'->r.alan, 'cls', k.ozet->'cls'->(v_cls || '/' || r.alan),
        'list', case when e.sira then (select jsonb_agg(public.kisi(x.user_id) || jsonb_build_object('net', x.net) order by x.net desc, x.y) from public.class_exam_results x where x.exam_id = p_id and x.class_id = v_cls and x.alan = r.alan and x.net is not null and x.d + x.y > 0) end) end);
end $$;

-- işaretler sık sık kaydedilir; teslim eden, süre bitene kadar geri dönebilir. İnterneti son anda kesilen öğrencinin işaretleri,
-- sonuçlar açılmadıysa 20 dakika daha alınır ve hocaya geç geldiği yazılır (denemeye hiç girmemiş olandan alınmaz).
-- p_seq kâğıdın sürümüdür: istemci yalnız yeni işaret varsa yükseltir. Dönen seq daha büyükse başka cihazda daha yenisi vardır
create function public.ce_answer(p_id uuid, p_ans text, p_alan text, p_done boolean default false, p_sn jsonb default null, p_seq bigint default null, p_eski bigint default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); e public.class_exams; r public.class_exam_results; v_cls uuid; v_gec int; v_bit boolean; v_cak boolean; v_son bigint; v_seq bigint := (extract(epoch from now()) * 1000)::bigint + 5000;
begin
  if not public.can_access_exam(p_id) then raise exception 'Bu denemeye erişimin yok.'; end if;
  perform public.ce_tazele(p_id); select * into e from public.class_exams where id = p_id; v_seq := least(coalesce(p_seq, v_seq), v_seq);
  if e.durum = 'hazir' then raise exception 'Deneme henüz başlamadı.'; end if;
  select c.class_id into v_cls from public.class_exam_classes c join public.memberships m on m.class_id = c.class_id and m.user_id = v_me and m.role = 'student' where c.exam_id = p_id limit 1;
  select * into r from public.class_exam_results where exam_id = p_id and user_id = v_me;
  if v_cls is null and r.user_id is null then raise exception 'Bu denemeye yalnızca sınıftaki öğrenciler girer.'; end if;
  if p_ans is null or p_ans !~ '^[A-E.-]*$' or char_length(p_ans) <> e.n then raise exception 'İşaretler okunamadı.'; end if;
  if coalesce(p_alan, '') not in ('TYT', 'AYT-SAY', 'AYT-EA', 'AYT-SOZ', 'YDT', 'OZEL') or (e.tur <> 'AYT' and p_alan <> e.tur) or (e.tur = 'AYT' and p_alan not like 'AYT-%') then raise exception 'Alan okunamadı.'; end if;
  if p_sn is not null and (jsonb_typeof(p_sn) <> 'array' or jsonb_array_length(p_sn) > e.n or exists (select 1 from jsonb_array_elements(p_sn) x where jsonb_typeof(x) <> 'number' or x::text::numeric not between 0 and 21600)) then p_sn := null; end if;
  if e.durum = 'bitti' then
    if r.done_at is not null and r.ans = p_ans then return jsonb_build_object('bitti', true, 'gec', r.gec, 'seq', r.seq); end if; -- aynı kâğıt ikinci kez geldi
    v_gec := greatest(1, extract(epoch from now() - e.ends_at))::int;
    if r.user_id is null or e.yayin_at is not null or v_gec > 1200 then raise exception 'Süre doldu.'; end if;
    -- süre biterken iki cihaz birden teslim ederse yeni işaretleri olan geçerlidir; önceden teslim eden değiştiremez
    if r.done_at is not null and (v_gec > 20 or v_seq <= r.seq or r.done_at < e.ends_at - interval '60 seconds') then raise exception 'Süre doldu.'; end if;
  end if;
  insert into public.class_exam_results as z (exam_id, user_id, class_id, alan, ans, sn, gec, done_at, seq) values (p_id, v_me, v_cls, p_alan, p_ans, p_sn, v_gec, case when p_done or v_gec is not null then now() end, v_seq)
  on conflict (exam_id, user_id) do update set alan = excluded.alan, ans = excluded.ans, sn = coalesce(excluded.sn, z.sn), gec = excluded.gec, saved_at = now(), done_at = excluded.done_at, seq = excluded.seq where z.seq <= excluded.seq and (p_eski is null or z.seq <= p_eski);
  v_cak := not found; -- p_eski: cihazın gördüğü son sürüm. Arada başka cihazdan yenisi gelmişse yazılmaz; cihaz onu alıp birleştirir, yeniden gönderir
  select done_at is not null, seq into v_bit, v_son from public.class_exam_results where exam_id = p_id and user_id = v_me;
  if v_gec is not null then perform public.ce_puanla(p_id, v_me); end if;
  return jsonb_build_object('bitti', v_bit, 'gec', v_gec, 'seq', v_son, 'cakis', v_cak, 'kalan', case when e.durum = 'acik' then greatest(0, extract(epoch from (e.ends_at - now()))) end, 'secs', e.secs);
end $$;

-- deneme sürerken hocanın tablosu: kim hangi testte kaç soru işaretledi (işaretlerin kendisi gitmez)
create function public.ce_canli(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); e public.class_exams;
begin
  if not public.ce_yonet(p_id) then raise exception 'Bu denemeyi yönetemezsin.'; end if;
  perform public.ce_tazele(p_id); select * into e from public.class_exams where id = p_id;
  return jsonb_build_object('durum', e.durum, 'kalan', case when e.durum = 'acik' then greatest(0, extract(epoch from (e.ends_at - now()))) end, 'simdi', now(),
    'list', coalesce((select jsonb_agg(public.kisi(r.user_id) || jsonb_build_object('cls', r.class_id, 'alan', r.alan, 'bas', r.started_at, 'kay', r.saved_at, 'bit', r.done_at,
        'i', (select jsonb_agg(char_length(regexp_replace(substr(r.ans, t.o, t.n), '[^A-E]', '', 'g')) order by t.j) from (
            select z.j, z.n::int, (1 + coalesce(sum(z.n) over (order by z.j rows between unbounded preceding and 1 preceding), 0))::int o
              from (select u.j, (select sum((a->>1)::int) from jsonb_array_elements(u.t->1) a) n from jsonb_array_elements(e.yapi) with ordinality u(t, j)) z) t)) order by r.started_at) from public.class_exam_results r where r.exam_id = p_id), '[]'::jsonb),
    'yok', coalesce((select jsonb_agg(public.kisi(m.user_id) || jsonb_build_object('cls', m.class_id)) from public.class_exam_classes c join public.memberships m on m.class_id = c.class_id and m.role = 'student'
        where c.exam_id = p_id and not exists (select 1 from public.class_exam_results r where r.exam_id = p_id and r.user_id = m.user_id)), '[]'::jsonb));
end $$;

-- hocanın raporu: bütün kâğıtlar, girmeyenler ve herkesin aynı türdeki bir önceki sınıf denemesi
create function public.ce_rapor(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); e public.class_exams;
begin
  if not public.ce_yonet(p_id) then raise exception 'Bu denemeyi yönetemezsin.'; end if;
  perform public.ce_tazele(p_id); select * into e from public.class_exams where id = p_id;
  return jsonb_build_object('durum', e.durum, 'list', coalesce((select jsonb_agg(public.kisi(r.user_id) || jsonb_build_object('cls', r.class_id, 'alan', r.alan, 'ans', r.ans, 'sn', r.sn, 'd', r.d, 'y', r.y, 'b', r.b, 'net', r.net,
        'bas', r.started_at, 'bit', r.done_at, 'gec', r.gec, 'once', (select r2.net from public.class_exam_results r2 join public.class_exams e2 on e2.id = r2.exam_id
            where r2.user_id = r.user_id and r2.exam_id <> p_id and e2.institution_id = e.institution_id and r2.alan = r.alan and r.alan <> 'OZEL' and r2.net is not null and e2.started_at < e.started_at order by e2.started_at desc limit 1))
      order by r.net desc nulls last, r.y nulls last) from public.class_exam_results r where r.exam_id = p_id), '[]'::jsonb),
    'yok', coalesce((select jsonb_agg(public.kisi(m.user_id) || jsonb_build_object('cls', m.class_id)) from public.class_exam_classes c join public.memberships m on m.class_id = c.class_id and m.role = 'student'
        where c.exam_id = p_id and not exists (select 1 from public.class_exam_results r where r.exam_id = p_id and r.user_id = m.user_id)), '[]'::jsonb));
end $$;

-- bir öğrencinin bu dershanedeki sınıf denemeleri (karne için)
create function public.ce_gecmis(p_id uuid, p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := public.ben();
begin
  if not public.ce_yonet(p_id) then raise exception 'Bu denemeyi yönetemezsin.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'at', x.started_at, 'alan', x.alan, 'net', x.net, 'sira', x.sira, 'kac', x.kac) order by x.started_at desc) from (
    select e.id, e.title, e.started_at, r.alan, r.net, (select count(*) + 1 from public.class_exam_results y where y.exam_id = e.id and y.alan = r.alan and y.net > r.net and y.d + y.y > 0) sira, (select count(*) from public.class_exam_results y where y.exam_id = e.id and y.alan = r.alan and y.net is not null and y.d + y.y > 0) kac
      from public.class_exam_results r join public.class_exams e on e.id = r.exam_id
     where r.user_id = p_user and r.net is not null and r.d + r.y > 0 and e.institution_id = (select z.institution_id from public.class_exams z where z.id = p_id) order by e.started_at desc limit 12) x), '[]'::jsonb);
end $$;

create function public.ce_list(p_class uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.ben(); v_inst uuid; v_y boolean; r record;
begin
  select institution_id into v_inst from public.classes where id = p_class; v_y := v_inst is not null and public.is_staff(v_inst);
  if v_inst is null or not (v_y or coalesce(public.my_class(v_inst) = p_class, false)) then raise exception 'Bu sınıfa erişimin yok.'; end if;
  for r in select e.id from public.class_exams e join public.class_exam_classes c on c.exam_id = e.id and c.class_id = p_class where e.durum <> 'bitti' and e.durum <> public.ce_hal(e.durum, e.plan_at, e.ends_at, e.secs) loop perform public.ce_tazele(r.id); end loop;
  return coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'title', e.title, 'tur', e.tur, 'ders', case when e.tur = 'OZEL' and jsonb_array_length(e.yapi) = 1 then e.yapi -> 0 ->> 0 end, 'n', e.n, 'secs', e.secs, 'durum', e.durum, 'plan', e.plan_at, 'basla', e.started_at, 'at', e.created_at, 'yayin', e.yayin_at, 'yonet', v_y,
      'anahtar', case when v_y then exists (select 1 from public.class_exam_keys k where k.exam_id = e.id and k.key ~ '[A-E]') end,
      'katilan', (select count(*) from public.class_exam_results x where x.exam_id = e.id and x.class_id = p_class),
      'ort', case when v_y or e.yayin_at is not null then (select round(avg(x.net), 2) from public.class_exam_results x where x.exam_id = e.id and x.class_id = p_class and x.d + x.y > 0) end,
      'girdi', b.user_id is not null, 'net', case when e.yayin_at is not null then b.net end) order by coalesce(e.started_at, e.plan_at, e.created_at) desc)
    from (select z.* from public.class_exams z join public.class_exam_classes c on c.exam_id = z.id and c.class_id = p_class order by coalesce(z.started_at, z.plan_at, z.created_at) desc limit 30) e
    left join public.class_exam_results b on b.exam_id = e.id and b.user_id = v_me), '[]'::jsonb);
end $$;

-- ───────────────────────── var olanların genişletilmesi ─────────────────────────

create or replace function public.app_config() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('v', 22, 'simdi', now(),
    'kapali', coalesce((select jsonb_object_agg(f.key, f.note) from public.app_flags f where not f.acik), '{}'::jsonb),
    'duyuru', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'title', n.title, 'body', n.body, 'link', n.link, 'hedef', n.hedef, 'tur', n.tur,
        'at', n.starts_at, 'ozel', n.user_id is not null) order by n.starts_at desc)
      from public.notices n where n.starts_at <= now() and (n.ends_at is null or n.ends_at > now())
        and (n.user_id is null or n.user_id = (select auth.uid()))), '[]'::jsonb),
    'gizli', coalesce((select jsonb_agg(h.qid) from public.q_hidden h), '[]'::jsonb))
$$;

-- gelen kutusu: 'deneme' eklendi (öğrenciye: yaklaşan, süren ve sonucu açılan; hocaya: süren ve sonucu bekleyen)
create or replace function public.inbox(p_since timestamptz default null) returns jsonb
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
        where (q.durum = 'lobi' and q.created_at > now() - interval '3 hours') or (q.durum = 'acik' and q.ends_at > now())), '[]'::jsonb),
    'deneme', coalesce((select jsonb_agg(z.j order by z.o) from (
        select jsonb_build_object('id', e.id, 'title', e.title, 'tur', e.tur, 'n', e.n, 'secs', e.secs, 'durum', h.hal, 'plan', e.plan_at, 'bitis', coalesce(e.ends_at, e.plan_at + make_interval(secs => e.secs)), 'girdi', r.user_id is not null, 'bitti', r.done_at is not null, 'cls', (select jsonb_agg(y.class_id) from public.class_exam_classes y where y.exam_id = e.id),
            'sonuc', case when e.yayin_at is not null then left(md5(k.key || k.konu::text), 8) end) j, coalesce(e.plan_at, e.created_at) o
          from public.memberships m join public.class_exam_classes c on c.class_id = m.class_id join public.class_exams e on e.id = c.exam_id join public.class_exam_keys k on k.exam_id = e.id
          left join public.class_exam_results r on r.exam_id = e.id and r.user_id = v_me cross join lateral (select public.ce_hal(e.durum, e.plan_at, e.ends_at, e.secs) hal) h
         where m.user_id = v_me and m.role = 'student' and ((h.hal = 'hazir' and (e.plan_at < now() + interval '7 days' or (e.plan_at is null and e.created_at > now() - interval '12 hours')))
            or h.hal = 'acik' or (e.yayin_at > now() - interval '14 days' and r.net is not null))
        union all
        select jsonb_build_object('id', e.id, 'title', e.title, 'tur', e.tur, 'n', e.n, 'secs', e.secs, 'durum', h.hal, 'plan', e.plan_at, 'bitis', coalesce(e.ends_at, e.plan_at + make_interval(secs => e.secs)), 'hoca', true, 'anahtar', k.key ~ '[A-E]', 'cls', (select jsonb_agg(y.class_id) from public.class_exam_classes y where y.exam_id = e.id)) j, coalesce(e.plan_at, e.created_at)
          from public.class_exams e join public.class_exam_keys k on k.exam_id = e.id cross join lateral (select public.ce_hal(e.durum, e.plan_at, e.ends_at, e.secs) hal) h
         where e.created_by = v_me and public.is_staff(e.institution_id) and (h.hal = 'acik' or (h.hal = 'hazir' and e.plan_at < now() + interval '1 day')
            or (h.hal = 'bitti' and e.yayin_at is null and coalesce(e.ends_at, e.plan_at) > now() - interval '7 days' and exists (select 1 from public.class_exam_results x where x.exam_id = e.id)))
        order by o desc limit 12) z), '[]'::jsonb));
end $$;

-- üye olmayan için my_class boş döner; boşla karşılaştırma "hayır" sayılmadığından sınıfın hedef toplamları dışarıdan okunabiliyordu
create or replace function public.goal_list(p_class uuid, p_week date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_inst uuid;
begin
  select institution_id into v_inst from public.classes where id = p_class;
  if v_inst is null or not (public.is_staff(v_inst) or coalesce(public.my_class(v_inst) = p_class, false)) then raise exception 'Sınıf bulunamadı.'; end if;
  return public.goal_json(p_class, p_week);
end $$;

-- deneme:<id> denemeye girebilenler dinler
create or replace function public.topic_sosyal(t text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := (select auth.uid()); v_id uuid;
begin
  if v_me is null or t is null or t !~ '^(kisi|sinav|esles|deneme):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;
  v_id := split_part(t, ':', 2)::uuid;
  return case split_part(t, ':', 1) when 'kisi' then v_id = v_me when 'sinav' then public.can_access_quiz(v_id) when 'deneme' then public.can_access_exam(v_id)
    else exists (select 1 from public.matches m where m.id = v_id and v_me in (m.a, m.b) and m.ended_at is null) end;
end $$;

-- ───────────────────────── izinler ─────────────────────────

do $$
declare f record;
  acik text[] := array['can_access_exam', 'ce_new', 'ce_edit', 'ce_key', 'ce_do', 'ce_get', 'ce_answer', 'ce_canli', 'ce_rapor', 'ce_gecmis', 'ce_list'];
  ic text[] := array['ce_yonet', 'ce_hal', 'ce_puanla', 'ce_ozetle', 'ce_tazele', 'ce_plan_oku', 'ce_link_oku'];
begin
  for f in select p.oid::regprocedure::text sig, p.proname ad from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any(acik || ic) loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    if f.ad = any(acik) then execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop;
end $$;

commit;
