-- 015: 백업 불러오기 (설정 > 데이터 > 백업, 원장님만)
-- backup_restore(data) : data = { "표 이름": [줄, ...], ... } 로 받은 표들을 지우고 그대로 다시 넣는다.
-- 받은 표만 바꾸고(없는 표는 그대로), 로그인 계정(staff)·접속 기록(staff_seen)은 건드리지 않는다.
create or replace function backup_restore(data jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  ord text[] := array['subjects','employees','app_settings','students','student_terms','status_changes','attendance',
                      'attendance_cells','payments','ticket_plans','activity_log','cell_log','change_log','log_notes','trials'];
  t text; i int; n int; res jsonb := '{}'::jsonb;
begin
  if not is_owner() then raise exception '원장님만 불러올 수 있습니다'; end if;
  -- 지우기: 자식 표부터
  for i in reverse array_length(ord, 1) .. 1 loop
    t := ord[i];
    if data ? t and to_regclass('public.' || t) is not null then execute format('delete from %I', t); end if;
  end loop;
  -- 넣기: 부모 표부터 (id를 그대로 넣고 번호 매기기를 맞춤)
  foreach t in array ord loop
    if data ? t and to_regclass('public.' || t) is not null then
      execute format('insert into %I overriding system value select * from jsonb_populate_recordset(null::%I, $1)', t, t) using data -> t;
      get diagnostics n = row_count;
      res := res || jsonb_build_object(t, n);
      if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'id')
         and pg_get_serial_sequence(t, 'id') is not null then
        execute format('select setval(pg_get_serial_sequence(%L, ''id''), greatest(coalesce((select max(id) from %I), 0), 1))', t, t);
      end if;
    end if;
  end loop;
  return res;
end $$;

revoke all on function backup_restore(jsonb) from public;
grant execute on function backup_restore(jsonb) to authenticated;
