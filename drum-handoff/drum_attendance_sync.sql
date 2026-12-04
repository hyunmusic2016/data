-- 출석부(현실용음악학원) → 정기 수업 자동 반영 (받는 쪽)
-- 예약 사이트 Supabase 프로젝트(fjmfsvzvdypwfztiaazj)의 SQL Editor 에서 실행. 여러 번 실행해도 괜찮습니다.
-- 저장소에는 supabase/attendance_sync.sql 로 추가하세요.
--
-- 하는 일
--  · drum_lesson_slots 에 source(출처) 칸 추가. 손으로 넣은 칸은 비어 있음(null).
--  · drum_sync_lessons(): 출석부가 보낸 "있어야 할 칸" 목록으로 자기 출처(source) 칸만 넣고 뺌.
--      - 손으로 넣은 칸·다른 출처 칸(합주실 칸 포함) 은 절대 바꾸지 않음 → 겹치면 conflicts 로 알려 줌
--      - 비밀 토큰(해시만 저장)이 맞아야 실행됨, drum_ 표만 건드림
--      - 오늘 요일 칸이 바뀌고 오늘 예약표가 이미 만들어졌으면, 아직 시작 안 한 칸만 오늘 예약표도 고침
--  · drum_sync_log: 실행 결과 기록(관리자만 읽음)

-- 1) 표 ---------------------------------------------------------------
alter table public.drum_lesson_slots add column if not exists source text;

create table if not exists public.drum_sync_sources (
  source     text primary key,
  token_hash text not null,            -- sha256(토큰) 16진수. 토큰 자체는 저장하지 않음
  last_seq   bigint not null default 0 -- 늦게 도착한 예전 요청 무시용
);

create table if not exists public.drum_sync_log (
  id     bigint generated always as identity primary key,
  at     timestamptz not null default now(),
  source text,
  dry    boolean,
  result jsonb
);

-- 2) 권한 -------------------------------------------------------------
alter table public.drum_sync_sources enable row level security;   -- 정책 없음 = 아무도 직접 못 읽음
alter table public.drum_sync_log     enable row level security;
revoke all on public.drum_sync_sources from anon, authenticated;
revoke all on public.drum_sync_log     from anon, authenticated;
grant select on public.drum_sync_log to authenticated;
drop policy if exists "drum admins read sync log" on public.drum_sync_log;
create policy "drum admins read sync log" on public.drum_sync_log
  for select to authenticated using (public.drum_is_admin());

-- 3) 받는 함수 ----------------------------------------------------------
drop function if exists public.drum_sync_lessons(text, text, jsonb, jsonb, boolean, boolean, boolean, bigint, text);
create or replace function public.drum_sync_lessons(
  p_token   text,
  p_source  text,
  p_slots   jsonb,                    -- [{"w":2,"s":7}, …]  w 0=일…6=토, s 0~17
  p_skipped jsonb   default '[]',     -- 출석부가 넣지 못한 수업(기록용)
  p_dry     boolean default true,     -- true = 미리 보기(아무것도 안 바꿈)
  p_keep    boolean default false,    -- true = 출석부에서 빠진 칸도 지우지 않음
  p_today   boolean default true,     -- true = 오늘 예약표도 고침
  p_seq     bigint  default null,
  p_label   text    default '수업',
  p_room    text    default 'drum'    -- 'band'(합주실) / 'drum'(드럼연습실). 다른 방에 있던 자기 칸은 지움
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  src    public.drum_sync_sources;
  d      date := (now() at time zone 'Asia/Seoul')::date;
  dow    int  := extract(dow from (now() at time zone 'Asia/Seoul'))::int;
  -- 지금 진행 중인 칸 번호(1시 전이면 음수). 이 칸 다음부터만 오늘 예약표를 고침
  cur    int  := floor(extract(epoch from ((now() at time zone 'Asia/Seoul')::time - time '13:00')) / 1800)::int;
  lbl    text := left(coalesce(nullif(trim(p_label), ''), '수업'), 20);
  want   jsonb; bad jsonb;
  v_add jsonb; v_del jsonb; v_conf jsonb;
  t_add jsonb := '[]'; t_del jsonb := '[]'; t_conf jsonb := '[]';
  applied boolean;
  res    jsonb;
begin
  select * into src from public.drum_sync_sources where source = p_source;
  if src.source is null or src.token_hash <> encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') then
    raise exception 'drum_sync: 인증 실패' using errcode = '28000';
  end if;
  if p_room is null or p_room not in ('band', 'drum') then
    raise exception 'drum_sync: 방 이름이 틀림';
  end if;

  if not p_dry then
    perform pg_advisory_xact_lock(hashtext('drum_sync:' || p_source));
    select * into src from public.drum_sync_sources where source = p_source for update;
    if p_seq is not null and p_seq < src.last_seq then
      return jsonb_build_object('ok', true, 'stale', true);
    end if;
  end if;

  -- 받은 목록 정리(틀린 값은 bad 로)
  select coalesce(jsonb_agg(distinct jsonb_build_object('w', (e->>'w')::int, 's', (e->>'s')::int)), '[]')
    into want
    from jsonb_array_elements(coalesce(p_slots, '[]')) e
   where (e->>'w') ~ '^[0-6]$' and (e->>'s') ~ '^[0-9]{1,2}$' and (e->>'s')::int <= 17;
  select coalesce(jsonb_agg(e), '[]') into bad
    from jsonb_array_elements(coalesce(p_slots, '[]')) e
   where not ((e->>'w') ~ '^[0-6]$' and (e->>'s') ~ '^[0-9]{1,2}$' and (e->>'s')::int <= 17);

  -- 넣을 칸(그 방에 아무 칸도 없는 곳)
  with w as (select (e->>'w')::smallint w, (e->>'s')::smallint s from jsonb_array_elements(want) e)
  select coalesce(jsonb_agg(jsonb_build_object('w', w.w, 's', w.s) order by w.w, w.s), '[]') into v_add
    from w where not exists (select 1 from public.drum_lesson_slots l where l.weekday = w.w and l.room = p_room and l.slot = w.s);

  -- 겹치는 칸(손으로 넣은 칸·다른 출처 칸) → 안 바꾸고 알려 줌
  with w as (select (e->>'w')::smallint w, (e->>'s')::smallint s from jsonb_array_elements(want) e)
  select coalesce(jsonb_agg(jsonb_build_object('w', w.w, 's', w.s, 'label', l.label, 'source', l.source) order by w.w, w.s), '[]') into v_conf
    from w join public.drum_lesson_slots l on l.weekday = w.w and l.room = p_room and l.slot = w.s
   where l.source is distinct from p_source;

  -- 뺄 칸: 다른 방에 있는 자기 칸(방을 바꾼 경우) + (p_keep 아니면) 출석부에서 빠진 칸
  with w as (select (e->>'w')::smallint w, (e->>'s')::smallint s from jsonb_array_elements(want) e)
  select coalesce(jsonb_agg(jsonb_build_object('r', l.room, 'w', l.weekday, 's', l.slot, 'label', l.label) order by l.room, l.weekday, l.slot), '[]') into v_del
    from public.drum_lesson_slots l
   where l.source = p_source
     and (l.room <> p_room
          or (not p_keep and not exists (select 1 from w where w.w = l.weekday and w.s = l.slot)));

  -- 오늘 예약표(이미 만들어진 경우만, 아직 시작 안 한 칸만)
  applied := exists (select 1 from public.drum_lesson_applied where day = d);
  if p_today and applied then
    select coalesce(jsonb_agg(jsonb_build_object('s', (a->>'s')::int) order by (a->>'s')::int), '[]') into t_add
      from jsonb_array_elements(v_add) a
     where (a->>'w')::int = dow and (a->>'s')::int > cur
       and not exists (select 1 from public.drum_reservations r where r.day = d and r.room = p_room and r.slot = (a->>'s')::int);
    select coalesce(jsonb_agg(jsonb_build_object('s', (a->>'s')::int, 'name', r.name) order by (a->>'s')::int), '[]') into t_conf
      from jsonb_array_elements(v_add) a
      join public.drum_reservations r on r.day = d and r.room = p_room and r.slot = (a->>'s')::int
     where (a->>'w')::int = dow and (a->>'s')::int > cur and r.name <> lbl;
    select coalesce(jsonb_agg(jsonb_build_object('r', x->>'r', 's', (x->>'s')::int) order by x->>'r', (x->>'s')::int), '[]') into t_del
      from jsonb_array_elements(v_del) x
      join public.drum_reservations r on r.day = d and r.room = x->>'r' and r.slot = (x->>'s')::int
     where (x->>'w')::int = dow and (x->>'s')::int > cur and r.name = x->>'label';
  end if;

  if not p_dry then
    insert into public.drum_lesson_slots (weekday, room, slot, label, source)
    select (a->>'w')::smallint, p_room, (a->>'s')::smallint, lbl, p_source from jsonb_array_elements(v_add) a
    on conflict do nothing;
    delete from public.drum_lesson_slots l
     using jsonb_array_elements(v_del) x
     where l.weekday = (x->>'w')::int and l.room = x->>'r' and l.slot = (x->>'s')::int and l.source = p_source;
    insert into public.drum_reservations (day, room, slot, name)
    select d, p_room, (a->>'s')::smallint, lbl from jsonb_array_elements(t_add) a
    on conflict do nothing;
    delete from public.drum_reservations r
     using jsonb_array_elements(t_del) x
     where r.day = d and r.room = x->>'r' and r.slot = (x->>'s')::int;
    update public.drum_sync_sources set last_seq = greatest(last_seq, coalesce(p_seq, last_seq)) where source = p_source;
  end if;

  res := jsonb_build_object(
    'ok', true, 'dry', p_dry, 'keep', p_keep, 'room', p_room, 'today', d, 'today_applied', applied,
    'added', v_add, 'removed', v_del, 'conflicts', v_conf,
    'today_added', t_add, 'today_removed', t_del, 'today_conflicts', t_conf,
    'skipped', coalesce(p_skipped, '[]'), 'bad', bad);
  insert into public.drum_sync_log (source, dry, result) values (p_source, p_dry, res);
  delete from public.drum_sync_log where at < now() - interval '90 days';
  return res;
end;
$$;
revoke all on function public.drum_sync_lessons(text, text, jsonb, jsonb, boolean, boolean, boolean, bigint, text, text) from public;
grant execute on function public.drum_sync_lessons(text, text, jsonb, jsonb, boolean, boolean, boolean, bigint, text, text) to anon, authenticated;

-- 4) 출석부 연결 등록 ▼ '여기에_해시' 를 출석부 쪽에서 받은 해시(64글자)로 바꿔서 실행 -------
-- insert into public.drum_sync_sources (source, token_hash) values ('출석부:장근호', '여기에_해시')
-- on conflict (source) do update set token_hash = excluded.token_hash;
