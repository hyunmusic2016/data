-- 018: 한글 아이디 로그인 고침 (아이폰·맥은 한글을 자모로 나눠 보내는 경우가 있어 NFC로 맞춰 비교, 이메일 칸이 비어 있으면 연결된 계정 이메일 사용)
update employees set login_id = normalize(trim(login_id), NFC) where login_id is not null;
create or replace function login_email(lid text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(nullif(e.email, ''), u.email) from employees e left join auth.users u on u.id = e.user_id
  where lower(normalize(trim(e.login_id), NFC)) = lower(normalize(trim(lid), NFC))
    and (e.leave_date is null or e.leave_date > current_date)
    and coalesce(nullif(e.email, ''), u.email) is not null
  limit 1
$$;
revoke all on function login_email(text) from public;
grant execute on function login_email(text) to anon, authenticated;
