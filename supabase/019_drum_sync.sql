-- 019: 출석부 → 드럼 예약 사이트 정기 수업 자동 반영 (보내는 쪽)
-- 출석부 Supabase 프로젝트의 SQL Editor 에서 실행. 여러 번 실행해도 괜찮습니다.
-- 먼저 예약 사이트 쪽 drum_attendance_sync.sql 을 실행해 두세요.
--
-- · drum_sync_calc(): 오늘 기준 장근호 강사님 재원생의 기본 수업 시간을 30분 칸으로 계산
--     (휴원·퇴원 중이면 빠짐, 1시~10시 밖·30분 단위가 아닌 수업은 skip 으로 알려 줌)
-- · drum_sync_push(): 계산한 칸을 예약 사이트 drum_sync_lessons() 로 보냄(pg_net)
-- · drum_sync_exc(): 출석부 칸의 연기·보강(오늘~62일 뒤) → 그날 정기 수업 빼기(off) / 보강 날짜·시간에 수업 넣기(on)
-- · 원생·수업 변경·휴원/퇴원/복귀·연기·보강이 저장될 때마다 바로 보냄(트리거), 매일 0:01 한 번 더(앞날 변경 반영)
-- · 비밀 토큰은 Vault 에만 있음(이 파일·브라우저·GitHub 에 없음). 예약 사이트에는 해시만 등록

create extension if not exists pg_net;

-- 1) 설정 -------------------------------------------------------------
create table if not exists drum_sync_cfg (
  id         int primary key default 1 check (id = 1),
  enabled    boolean not null default false,  -- 미리 보기 확인 뒤 true 로
  teacher    text    not null default '장근호',
  source     text    not null default '출석부:장근호',
  label      text    not null default '수업',
  keep_ended boolean not null default false,  -- true = 출석부에서 빠진 수업도 예약 사이트에서 안 지움
  fix_today  boolean not null default true,   -- true = 오늘 예약표도 고침
  url        text    not null default 'https://fjmfsvzvdypwfztiaazj.supabase.co',
  anon_key   text    not null default 'sb_publishable_9YptdubBSNMKrHR-ppmSCQ_RfDtuqTw'  -- 예약 사이트 공개 키(config.js 와 같음)
);
alter table drum_sync_cfg add column if not exists room text not null default 'band' check (room in ('band', 'drum'));  -- band = 합주실
insert into drum_sync_cfg (id) values (1) on conflict do nothing;

create table if not exists drum_sync_runs (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  dry        boolean,
  request_id bigint
);
alter table drum_sync_runs add column if not exists exc jsonb;   -- 보낸 날짜별 예외(이름 포함, 결과 보기용)

alter table drum_sync_cfg  enable row level security;   -- 정책 없음 = 화면(직원 계정)에서는 못 읽음
alter table drum_sync_runs enable row level security;
revoke all on drum_sync_cfg, drum_sync_runs from anon, authenticated;

-- 2) 계산 -------------------------------------------------------------
-- 어떤 날짜의 값: 원생마다 첫 기록 = 등록 정보, 그 뒤 기록 = 변경(적용 날짜가 그 날 이하인 것 중 가장 늦은 것)
create or replace function drum_sync_pick(p_sid bigint, p_sec text, p_path text[], p_d date) returns jsonb
language sql stable security definer set search_path = public as $$
  with f as (select min(id) id from student_terms where student_id = p_sid and section = p_sec)
  select t.value #> p_path
    from student_terms t, f
   where t.student_id = p_sid and t.section = p_sec
     and coalesce(t.value ->> 'line', '1') = '1'   -- 과목 2부터의 변경은 섞지 않음
     and jsonb_typeof(t.value #> p_path) is not null and jsonb_typeof(t.value #> p_path) <> 'null'
     and (t.id = f.id or t.from_date <= p_d)
   order by (t.id = f.id), t.from_date desc, t.created_at desc, t.id desc
   limit 1
$$;

-- 12시간 글자(오전·오후 없음). m = 1시부터 지난 분
create or replace function drum_sync_hm(m int) returns text language sql immutable as $$
  select (((13 + m / 60) - 1) % 12 + 1)::text || ':' || lpad((m % 60)::text, 2, '0')
$$;

-- kind: slot(넣을 칸) / skip(못 넣음, 알려 줄 것) / off(휴원·퇴원·시작 전이라 뺌)
drop function if exists drum_sync_calc(date);
create or replace function drum_sync_calc(p_d date default null)
returns table (kind text, student text, weekday int, slot int, note text, sid bigint)
language plpgsql stable security definer set search_path = public as $$
declare
  dd   date := coalesce(p_d, (now() at time zone 'Asia/Seoul')::date);
  cf   drum_sync_cfg;
  s    record;
  tch  text; stt text; days jsonb; times jsonb; durv text;
  dy   text; tm text; mt text[]; h int; mi int; dur int; st int; w int; i int;
  WD   constant text[] := array['일','월','화','수','목','금','토'];
begin
  select * into cf from drum_sync_cfg where id = 1;
  for s in select x.id, x.name, x.join_date, x.status from students x order by x.name loop
    tch := drum_sync_pick(s.id, 'lesson', '{teacher}', dd) #>> '{}';
    continue when coalesce(trim(tch), '') <> cf.teacher;
    student := s.name; sid := s.id; weekday := null; slot := null;

    select c.kind into stt from status_changes c where c.student_id = s.id and c.date <= dd
     order by c.created_at desc, c.id desc limit 1;
    if stt is null and s.status in ('rest', 'out') then stt := s.status; end if;
    if stt in ('rest', 'out') then
      kind := 'off'; note := case stt when 'rest' then '휴원 중' else '퇴원' end; return next; continue;
    end if;
    if s.join_date is not null and s.join_date > dd then
      kind := 'off'; note := '입원 전 (' || s.join_date || ')'; return next; continue;
    end if;

    days  := drum_sync_pick(s.id, 'lesson', '{days}', dd);
    times := drum_sync_pick(s.id, 'lesson', '{times}', dd);
    durv  := drum_sync_pick(s.id, 'fee', '{extra,dur}', dd) #>> '{}';
    dur   := case when durv ~ '^[0-9]+$' then durv::int end;
    if days is null or jsonb_typeof(days) <> 'array' or jsonb_array_length(days) = 0 then
      kind := 'skip'; note := '수업 요일 없음'; return next; continue;
    end if;

    for dy in select jsonb_array_elements_text(days) loop
      w := array_position(WD, dy) - 1;
      weekday := w; slot := null;
      if w is null then kind := 'skip'; note := '요일 정해지지 않음(' || dy || ')'; return next; continue; end if;
      tm := times ->> dy;
      mt := regexp_match(coalesce(tm, ''), '^(\d{1,2}):(\d{2})$');
      if mt is null then kind := 'skip'; note := WD[w + 1] || ' 수업 시간 없음'; return next; continue; end if;
      h := mt[1]::int; mi := mt[2]::int;
      if h between 1 and 11 then h := h + 12; end if;          -- 학원 규칙: 1~11시는 오후
      st := h * 60 + mi - 13 * 60;                              -- 1시부터 지난 분
      if dur is null or dur <= 0 then
        kind := 'skip'; note := WD[w + 1] || ' ' || drum_sync_hm(greatest(st, 0)) || ' · 수업 길이(분) 없음'; return next; continue;
      end if;
      if st < 0 or st + dur > 9 * 60 then
        kind := 'skip'; note := WD[w + 1] || ' ' || tm || ' ' || dur || '분 · 오후 1시~10시 밖'; return next; continue;
      end if;
      if st % 30 <> 0 or dur % 30 <> 0 then
        kind := 'skip'; note := WD[w + 1] || ' ' || drum_sync_hm(st) || ' ' || dur || '분 · 30분 단위 아님'; return next; continue;
      end if;
      for i in 0 .. dur / 30 - 1 loop
        kind := 'slot'; slot := st / 30 + i;
        note := WD[w + 1] || ' ' || drum_sync_hm(st + i * 30) || '~' || drum_sync_hm(st + i * 30 + 30);
        return next;
      end loop;
    end loop;
  end loop;
end;
$$;

-- 출석부 칸의 연기('연')·보강('보' = 원래 수업 날, 'M' = 보강 날) — 이 강사님 원생만
-- v: 연 / 보 / M(slot = 보강 칸) / skip(보강 시간이 없거나 넣을 수 없음)
create or replace function drum_sync_events(p_from date, p_to date)
returns table (sid bigint, name text, day date, v text, slot int, note text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  cf drum_sync_cfg; r record; mt text[]; h int; mi int; st int; dur int; durv text; i int; tch text; lab text;
  WD constant text[] := array['일','월','화','수','목','금','토'];
begin
  select * into cf from drum_sync_cfg where id = 1;
  for r in
    select a.student_id sid0, s.name nm0, x.dy, x.val, a.cells -> '_mk' ->> (x.k || '-' || x.rid) mk
      from attendance_cells a
      join students s on s.id = a.student_id
      cross join lateral (
        select r0.key rid, c0.key k, c0.value val, (a.ym || '-01')::date + (c0.key::int - 1) dy
          from jsonb_each(a.cells) r0
          cross join lateral jsonb_each_text(case when jsonb_typeof(r0.value) = 'object' and r0.key ~ '^D\d+' then r0.value else '{}'::jsonb end) c0
         where c0.key ~ '^\d{1,2}$' and c0.key::int between 1 and 31 and c0.value in ('연', '보', 'M')
      ) x
     where a.ym ~ '^\d{4}-\d{2}$'
       and a.ym between to_char(p_from, 'YYYY-MM') and to_char(p_to, 'YYYY-MM')
       and to_char(x.dy, 'YYYY-MM') = a.ym and x.dy between p_from and p_to
     order by x.dy, s.name
  loop
    tch := drum_sync_pick(r.sid0, 'lesson', '{teacher}', r.dy) #>> '{}';
    continue when coalesce(trim(tch), '') <> cf.teacher;
    sid := r.sid0; name := r.nm0; day := r.dy; slot := null; note := null;
    lab := extract(month from r.dy)::int || '/' || extract(day from r.dy)::int || ' (' || WD[extract(dow from r.dy)::int + 1] || ') 보강';
    if r.val <> 'M' then v := r.val; return next; continue; end if;
    mt := regexp_match(coalesce(r.mk, ''), '^(\d{1,2}):(\d{2})$');
    if mt is null then v := 'skip'; note := lab || ' · 보강 시간 없음'; return next; continue; end if;
    h := mt[1]::int; mi := mt[2]::int;
    if h between 1 and 11 then h := h + 12; end if;
    st := h * 60 + mi - 13 * 60;
    durv := drum_sync_pick(r.sid0, 'fee', '{extra,dur}', r.dy) #>> '{}';
    dur  := case when durv ~ '^[0-9]+$' then durv::int end;
    if dur is null or dur <= 0 then v := 'skip'; note := lab || ' ' || r.mk || ' · 수업 길이(분) 없음'; return next; continue; end if;
    if st < 0 or st + dur > 9 * 60 then v := 'skip'; note := lab || ' ' || r.mk || ' ' || dur || '분 · 오후 1시~10시 밖'; return next; continue; end if;
    if st % 30 <> 0 or dur % 30 <> 0 then v := 'skip'; note := lab || ' ' || r.mk || ' ' || dur || '분 · 30분 단위 아님'; return next; continue; end if;
    v := 'M';
    for i in 0 .. dur / 30 - 1 loop slot := st / 30 + i; return next; end loop;
  end loop;
end;
$$;

-- 날짜별 예외: off = 그날 정기 수업 칸 빼기(연기·보강), on = 보강 날짜·시간 칸 넣기, skip = 못 넣음
-- (같은 칸을 쓰는 다른 원생의 정기 수업이 그날 있으면 빼지 않음)
create or replace function drum_sync_exc(p_days int default 62)
returns table (kind text, day date, slot int, student text, note text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  dd date := (now() at time zone 'Asia/Seoul')::date;
  dy date; w int;
begin
  for dy in select distinct e.day from drum_sync_events(dd, dd + p_days) e order by 1 loop
    w := extract(dow from dy)::int;
    return query
    with ev as (select * from drum_sync_events(dy, dy)),
    base as (select c.sid, c.student, c.slot from drum_sync_calc(dy) c where c.kind = 'slot' and c.weekday = w),
    offsid as (select distinct e.sid from ev e where e.v in ('연', '보')),
    kept as (select distinct b.slot from base b where b.sid not in (select o.sid from offsid o)),
    ons as (select e.slot, string_agg(distinct e.name, ', ') nm from ev e where e.v = 'M' group by e.slot)
    select 'off'::text, dy, b.slot, string_agg(distinct b.student, ', '), null::text
      from base b
     where b.sid in (select o.sid from offsid o)
       and b.slot not in (select k.slot from kept k) and b.slot not in (select n.slot from ons n)
     group by b.slot
    union all
    select 'on', dy, n.slot, n.nm, null from ons n where n.slot not in (select k.slot from kept k)
    union all
    select 'skip', dy, null, e.name, e.note from ev e where e.v = 'skip';
  end loop;
end;
$$;

-- 3) 보내기 -----------------------------------------------------------
create or replace function drum_sync_push(p_dry boolean default false) returns bigint
language plpgsql volatile security definer set search_path = public as $$
declare
  cf drum_sync_cfg; tok text; slots jsonb; skips jsonb; exc jsonb; rid bigint; seq bigint;
begin
  select * into cf from drum_sync_cfg where id = 1;
  if cf.id is null or (not cf.enabled and not p_dry) then return null; end if;
  select decrypted_secret into tok from vault.decrypted_secrets where name = 'drum_sync_token' limit 1;
  -- 거의 동시에 저장돼도 한 번에 하나씩 차례로 계산해서 보냄
  perform pg_advisory_xact_lock(hashtext('drum_sync_push'));
  if tok is null then raise warning 'drum_sync: Vault 에 drum_sync_token 이 없습니다'; return null; end if;

  select coalesce(jsonb_agg(distinct jsonb_build_object('w', c.weekday, 's', c.slot)), '[]') into slots
    from drum_sync_calc() c where c.kind = 'slot';
  select coalesce(jsonb_agg(jsonb_build_object('student', c.student, 'note', c.note)), '[]') into skips
    from drum_sync_calc() c where c.kind = 'skip';
  select coalesce(jsonb_agg(jsonb_build_object('d', x.day, 's', x.slot, 'k', x.kind, 'n', x.student) order by x.day, x.slot), '[]'),
         skips || coalesce(jsonb_agg(jsonb_build_object('student', x.student, 'note', x.note)) filter (where x.kind = 'skip'), '[]')
    into exc, skips
    from drum_sync_exc() x;
  select coalesce(jsonb_agg(e), '[]') into exc from jsonb_array_elements(exc) e where e->>'k' <> 'skip';

  insert into drum_sync_runs (dry, exc) values (p_dry, exc) returning id into seq;
  rid := net.http_post(
    url     := cf.url || '/rest/v1/rpc/drum_sync_lessons',
    body    := jsonb_build_object('p_token', tok, 'p_source', cf.source, 'p_slots', slots, 'p_skipped', skips,
                                  'p_dry', p_dry, 'p_keep', cf.keep_ended, 'p_today', cf.fix_today,
                                  'p_seq', seq, 'p_label', cf.label, 'p_room', cf.room,
                                  'p_exc', (select coalesce(jsonb_agg(e - 'n'), '[]') from jsonb_array_elements(exc) e)),
    headers := jsonb_build_object('Content-Type', 'application/json', 'apikey', cf.anon_key)
  );
  update drum_sync_runs set request_id = rid where id = seq;
  delete from drum_sync_runs where at < now() - interval '30 days';
  return rid;
end;
$$;

-- 마지막 결과를 읽기 쉽게 (보낸 뒤 1~2초 뒤에 실행)
create or replace function drum_sync_report()
returns table (구분 text, 요일 text, 시간 text, 내용 text)
language plpgsql stable security definer set search_path = public as $$
declare
  r record; j jsonb; e jsonb; dy date;
  WD constant text[] := array['일','월','화','수','목','금','토'];
begin
  select x.id, x.dry, x.request_id, x.exc into r from drum_sync_runs x order by x.id desc limit 1;
  if r.id is null then 구분 := '알림'; 내용 := '보낸 기록이 없습니다'; return next; return; end if;
  select h.status_code::text || '|' || coalesce(h.content, h.error_msg, '') into 내용 from net._http_response h where h.id = r.request_id;
  if 내용 is null then 구분 := '알림'; 내용 := '아직 응답이 없습니다. 잠시 뒤 다시 실행하세요'; return next; return; end if;
  if split_part(내용, '|', 1) <> '200' then 구분 := '오류'; return next; return; end if;
  j := substr(내용, position('|' in 내용) + 1)::jsonb;
  구분 := case when r.dry then '미리 보기' else '반영함' end;
  요일 := null; 시간 := null;
  내용 := '오늘 ' || (j->>'today') || ' · ' || coalesce(case j->>'room' when 'band' then '합주실' when 'drum' then '드럼연습실' end, '?') || ' · 출석부에서 빠진 칸 ' || case when (j->>'keep')::boolean then '안 지움' else '지움' end;
  return next;
  for e in select * from jsonb_array_elements(j->'added') loop
    구분 := '추가'; 요일 := WD[(e->>'w')::int + 1]; 시간 := drum_sync_hm((e->>'s')::int * 30) || '~' || drum_sync_hm((e->>'s')::int * 30 + 30); 내용 := null; return next;
  end loop;
  for e in select * from jsonb_array_elements(j->'removed') loop
    구분 := '삭제'; 요일 := WD[(e->>'w')::int + 1]; 시간 := drum_sync_hm((e->>'s')::int * 30) || '~' || drum_sync_hm((e->>'s')::int * 30 + 30); 내용 := case e->>'r' when 'band' then '합주실' when 'drum' then '드럼연습실' end; return next;
  end loop;
  for e in select * from jsonb_array_elements(j->'conflicts') loop
    구분 := '겹침(안 바꿈)'; 요일 := WD[(e->>'w')::int + 1]; 시간 := drum_sync_hm((e->>'s')::int * 30) || '~' || drum_sync_hm((e->>'s')::int * 30 + 30);
    내용 := '이미 있음: ' || (e->>'label') || coalesce(' (' || (e->>'source') || ')', ' (손으로 넣은 칸)'); return next;
  end loop;
  for e in select * from jsonb_array_elements(j->'today_added') loop
    구분 := '오늘 예약표 추가'; 요일 := '오늘'; 시간 := drum_sync_hm((e->>'s')::int * 30); 내용 := null; return next;
  end loop;
  for e in select * from jsonb_array_elements(j->'today_removed') loop
    구분 := '오늘 예약표 삭제'; 요일 := '오늘'; 시간 := drum_sync_hm((e->>'s')::int * 30); 내용 := case e->>'r' when 'band' then '합주실' when 'drum' then '드럼연습실' end; return next;
  end loop;
  for e in select * from jsonb_array_elements(j->'today_conflicts') loop
    구분 := '오늘 겹침(안 바꿈)'; 요일 := '오늘'; 시간 := drum_sync_hm((e->>'s')::int * 30); 내용 := '예약: ' || (e->>'name'); return next;
  end loop;
  for e in select * from jsonb_array_elements(coalesce(j->'exc_added', '[]')) loop
    dy := (e->>'d')::date;
    구분 := case e->>'k' when 'off' then '이날 수업 뺌' else '보강 넣음' end;
    요일 := extract(month from dy)::int || '/' || extract(day from dy)::int || ' (' || WD[extract(dow from dy)::int + 1] || ')';
    시간 := drum_sync_hm((e->>'s')::int * 30) || '~' || drum_sync_hm((e->>'s')::int * 30 + 30);
    내용 := (select x->>'n' from jsonb_array_elements(coalesce(r.exc, '[]')) x
             where x->>'d' = e->>'d' and x->>'s' = e->>'s' and x->>'k' = e->>'k' limit 1);
    return next;
  end loop;
  for e in select * from jsonb_array_elements(coalesce(j->'exc_removed', '[]')) loop
    dy := (e->>'d')::date;
    구분 := case e->>'k' when 'off' then '수업 뺌 취소' else '보강 취소' end;
    요일 := extract(month from dy)::int || '/' || extract(day from dy)::int || ' (' || WD[extract(dow from dy)::int + 1] || ')';
    시간 := drum_sync_hm((e->>'s')::int * 30) || '~' || drum_sync_hm((e->>'s')::int * 30 + 30);
    내용 := null;
    return next;
  end loop;
  for e in select * from jsonb_array_elements(j->'skipped') loop
    구분 := '못 넣음'; 요일 := null; 시간 := null; 내용 := (e->>'student') || ' · ' || (e->>'note'); return next;
  end loop;
end;
$$;

revoke all on function drum_sync_pick(bigint, text, text[], date), drum_sync_calc(date), drum_sync_events(date, date), drum_sync_exc(int),
  drum_sync_push(boolean), drum_sync_report() from public, anon, authenticated;

-- 출석부 칸 가운데 연기·보강에 관한 부분만 (바뀌었는지 비교용)
create or replace function drum_sync_sig(c jsonb) returns jsonb
language sql immutable as $$
  select coalesce(jsonb_object_agg(r.key || '|' || x.key, x.value), '{}') || jsonb_build_object('_mk', coalesce(c -> '_mk', '{}'))
    from jsonb_each(coalesce(c, '{}')) r
    cross join lateral jsonb_each_text(case when jsonb_typeof(r.value) = 'object' and r.key ~ '^D\d+' then r.value else '{}'::jsonb end) x
   where x.key ~ '^\d{1,2}$' and x.value in ('연', '보', 'M')
$$;

-- 4) 바뀌는 즉시 보내기: 저장(트랜잭션)이 끝날 때 한 번만 ------------------------
create or replace function drum_sync_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('drum.sync_tx', true), '') = txid_current()::text then return null; end if;
  if tg_table_name = 'attendance_cells' then
    -- 출결 칸은 자주 바뀜: 이번 달 이후 칸의 연기·보강이 바뀐 경우만 보냄
    if coalesce(case when tg_op <> 'DELETE' then new.ym end, old.ym) < to_char((now() at time zone 'Asia/Seoul')::date, 'YYYY-MM') then return null; end if;
    if tg_op = 'UPDATE' and drum_sync_sig(old.cells) = drum_sync_sig(new.cells) then return null; end if;
    if tg_op = 'INSERT' and drum_sync_sig(new.cells) = '{"_mk": {}}'::jsonb then return null; end if;
    if tg_op = 'DELETE' and drum_sync_sig(old.cells) = '{"_mk": {}}'::jsonb then return null; end if;
  end if;
  perform set_config('drum.sync_tx', txid_current()::text, true);
  begin
    perform drum_sync_push(false);
  exception when others then
    raise warning 'drum_sync: %', sqlerrm;   -- 출석부 저장은 절대 막지 않음
  end;
  return null;
end;
$$;

drop trigger if exists drum_sync_students on students;
create constraint trigger drum_sync_students after insert or update or delete on students
  deferrable initially deferred for each row execute function drum_sync_trg();
drop trigger if exists drum_sync_terms on student_terms;
create constraint trigger drum_sync_terms after insert or update or delete on student_terms
  deferrable initially deferred for each row execute function drum_sync_trg();
drop trigger if exists drum_sync_status on status_changes;
create constraint trigger drum_sync_status after insert or update or delete on status_changes
  deferrable initially deferred for each row execute function drum_sync_trg();
drop trigger if exists drum_sync_cells on attendance_cells;
create constraint trigger drum_sync_cells after insert or update or delete on attendance_cells
  deferrable initially deferred for each row execute function drum_sync_trg();

-- 5) 매일 0:01(한국 시간) 한 번 더: 적용 날짜가 앞날인 변경·휴원 날짜 반영 -----------
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('drum-sync-daily', '1 15 * * *', 'select public.drum_sync_push(false)');
exception when others then
  raise warning 'pg_cron 을 켜지 못했습니다(Database > Extensions 에서 pg_cron 켜고 다시 실행): %', sqlerrm;
end $$;

-- 6) 비밀 토큰 만들기 (한 번만) ---------------------------------------------
-- 토큰은 Vault 안에서 만들어지고 화면에는 해시만 나옵니다. 그 해시를 예약 사이트 쪽 4) 에 넣으세요.
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'drum_sync_token') then
    perform vault.create_secret(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'drum_sync_token');
  end if;
end $$;
select encode(sha256(convert_to(decrypted_secret, 'UTF8')), 'hex') as "예약 사이트에 넣을 해시"
  from vault.decrypted_secrets where name = 'drum_sync_token';
