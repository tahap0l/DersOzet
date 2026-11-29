-- Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
-- Arkadaş katılmadan hamle denenirse "oyun bitti" yerine doğru mesaj.
create or replace function public.chess_move(p_id uuid, p_ply int, p_san text, p_fen text, p_status text default null, p_result text default null, p_reason text default null) returns public.chess_games
language plpgsql security definer set search_path = '' as $$
declare v public.chess_games; me uuid := (select auth.uid());
begin
  select * into v from public.chess_games where id = p_id for update;
  if not found or me not in (v.white, v.black) then raise exception 'Bu oyunda değilsin.' using errcode = 'P0001'; end if;
  if v.status = 'waiting' then raise exception 'Arkadaşın henüz katılmadı.' using errcode = 'P0001'; end if;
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
