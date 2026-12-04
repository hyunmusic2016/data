-- 019_roster_push.sql — 출석부 수강생대장 → 예약 시스템(B1 연습실) 제휴회원 명부 보내기
--
-- · 예약 시스템(다른 Supabase 프로젝트 ibcvbnpqmlqmdwxkepbl)의 공개 함수 roster_sync 를 부릅니다.
--   구글 시트 Apps Script가 하던 일을 대신합니다(시트 연동은 끔).
-- · 보내는 것: 재원생(status = 'act')마다 {no: 등록번호, name: 이름(빈칸 없앰, "/" 앞), pw4: 원생 전화번호 뒤 4자리(없으면 보호자 번호)}.
--   휴원·퇴원생은 보내지 않습니다(지금 시트와 같은 결과). 그 밖의 정보는 보내지 않습니다.
-- · 연동 열쇠는 이 프로젝트의 Vault(비밀 값 보관함)에 이름 'roster_token' 으로만 둡니다. 코드·GitHub에는 없습니다.
-- · 10분마다(pg_cron) 명부가 바뀌었거나, 마지막 성공이 50분 넘었거나, 지난번이 실패했으면 보냅니다.
-- · 예약 쪽 규칙(0명·절반 넘게 빠지면 거절, bcrypt, 연결)은 예약 쪽 roster_sync가 그대로 합니다.
-- · 함수는 rlink 스키마에만 있어 화면·공개 키로는 부를 수 없습니다(SQL Editor와 예약 실행만).
--
-- 먼저 대시보드 → Database → Extensions 에서 pg_net, pg_cron 을 켠 뒤 이 파일을 실행하십시오.
-- 예약 실행(10분마다) 등록은 이 파일 맨 아래 주석의 SQL을, 첫 시험이 성공한 뒤에 따로 실행합니다.

create schema if not exists rlink;
revoke all on schema rlink from public, anon, authenticated;

create table if not exists rlink.state (
  id        int primary key default 1 check (id = 1),
  last_hash text,                  -- 마지막으로 보낸 명부의 지문(내용이 바뀌었는지 보는 용도)
  last_req  bigint,                -- 마지막 요청 번호(net._http_response 의 id)
  last_at   timestamptz,           -- 마지막으로 보낸 시각
  ok_at     timestamptz,           -- 마지막으로 성공을 확인한 시각
  last_msg  text                   -- 마지막 결과 글
);
insert into rlink.state (id) values (1) on conflict (id) do nothing;
revoke all on rlink.state from public, anon, authenticated;

-- 보낼 명부(재원생만, 등록번호 순)
create or replace function rlink.rows() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('no', s.reg_no::text, 'name', s.nm, 'pw4', right(s.dg, 4)) order by s.reg_no), '[]'::jsonb)
  from (
    select st.reg_no,
           regexp_replace(split_part(st.name, '/', 1), '\s', '', 'g') as nm,
           case when length(regexp_replace(coalesce(st.phone, ''), '\D', '', 'g')) >= 4
                then regexp_replace(coalesce(st.phone, ''), '\D', '', 'g')
                else regexp_replace(coalesce(st.gphone, ''), '\D', '', 'g') end as dg
    from public.students st
    where st.status = 'act'
  ) s
  where length(s.dg) >= 4
$$;

-- 지난번 요청의 결과를 읽어 state에 적음(결과가 아직 안 왔으면 그대로)
create or replace function rlink.check_last() returns text
language plpgsql set search_path = '' as $$
declare st rlink.state; r record; body jsonb;
begin
  select * into st from rlink.state where id = 1;
  if st.last_req is null then return '아직 보낸 적이 없습니다.'; end if;
  if st.ok_at is not null and st.ok_at = st.last_at then return st.last_msg; end if;  -- 이미 성공을 확인함
  select status_code, content, error_msg, timed_out into r from net._http_response where id = st.last_req;
  if not found then
    if st.last_at < now() - interval '5 minutes' then return '지난번 결과를 찾지 못했습니다(다시 보냄).'; end if;
    return '결과를 기다리는 중입니다.';
  end if;
  begin body := r.content::jsonb; exception when others then body := null; end;
  if r.status_code = 200 and coalesce((body->>'ok')::boolean, false) then
    update rlink.state set ok_at = st.last_at,
      last_msg = '성공: 명부 ' || (body->>'count') || '명 (새로 ' || (body->>'added') || ', 바뀜 ' || (body->>'changed') ||
                 ', 빠짐 ' || (body->>'removed') || ', 자동 연결 ' || (body->>'linked') || ')' ||
                 case when jsonb_array_length(coalesce(body->'skipped', '[]')) > 0 then ' · 건너뜀: ' || (body->'skipped')::text else '' end
      where id = 1;
  else
    update rlink.state set
      last_msg = '실패: ' || coalesce(body->>'msg', body->>'message', r.error_msg, case when r.timed_out then '시간 초과' end, 'HTTP ' || r.status_code)
      where id = 1;
  end if;
  return (select last_msg from rlink.state where id = 1);
end $$;

-- 명부 보내기. p_force = 예약 쪽 "강제로 반영"(한 번에 절반 넘게 빠질 때만), p_auto = 예약 실행용(바뀐 게 없으면 안 보냄)
create or replace function rlink.push(p_force boolean default false, p_auto boolean default false) returns text
language plpgsql set search_path = '' as $$
declare st rlink.state; v_rows jsonb := rlink.rows(); h text := md5(v_rows::text); tk text; rid bigint; prev text;
begin
  prev := rlink.check_last();
  select * into st from rlink.state where id = 1;
  if p_auto then
    if prev = '결과를 기다리는 중입니다.' then return prev; end if;
    if st.last_hash = h and st.ok_at is not null and st.ok_at = st.last_at and st.ok_at > now() - interval '50 minutes' then
      return '바뀐 것 없음';
    end if;
  end if;
  select decrypted_secret into tk from vault.decrypted_secrets where name = 'roster_token' limit 1;
  if tk is null or tk = '' then return '연동 열쇠가 없습니다. Vault에 roster_token 을 넣으십시오.'; end if;
  if jsonb_array_length(v_rows) = 0 then return '보낼 재원생이 없습니다.'; end if;
  select net.http_post(
    url := 'https://ibcvbnpqmlqmdwxkepbl.supabase.co/rest/v1/rpc/roster_sync',
    body := jsonb_build_object('p_token', tk, 'p_rows', v_rows, 'p_force', coalesce(p_force, false)),
    headers := jsonb_build_object('Content-Type', 'application/json', 'apikey', 'sb_publishable_EuDlhpMAm69J4qB0pMFVYA_bh5RWzo2'),
    timeout_milliseconds := 20000
  ) into rid;
  update rlink.state set last_hash = h, last_req = rid, last_at = now(), last_msg = '보냄(결과 기다리는 중)' where id = 1;
  return '보냈습니다: 재원생 ' || jsonb_array_length(v_rows) || '명. 1분 뒤 select rlink.result(); 로 결과를 확인하십시오.';
end $$;

-- 결과 보기
create or replace function rlink.result() returns text
language plpgsql set search_path = '' as $$
declare m text; st rlink.state;
begin
  m := rlink.check_last();
  select * into st from rlink.state where id = 1;
  return m || ' · 보낸 시각 ' || coalesce(to_char(st.last_at at time zone 'Asia/Seoul', 'MM/DD HH24:MI'), '-') ||
         ' · 마지막 성공 ' || coalesce(to_char(st.ok_at at time zone 'Asia/Seoul', 'MM/DD HH24:MI'), '없음');
end $$;

revoke execute on all functions in schema rlink from public, anon, authenticated;

-- ===== 첫 시험이 성공한 뒤에 따로 실행: 10분마다 자동 보내기 =====
-- select cron.schedule('roster-push', '*/10 * * * *', $$select rlink.push(false, true)$$);
-- 끄기: select cron.unschedule('roster-push');
