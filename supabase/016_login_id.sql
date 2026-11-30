-- 016: 한글 로그인 아이디 (직원명부 '로그인 아이디' 칸)
-- 로그인 화면에서 '@' 없는 아이디를 넣으면 이 함수로 연결된 이메일을 찾아 로그인한다. (해임된 직원은 안 찾음)
alter table employees add column if not exists login_id text;
create unique index if not exists employees_login_id_key on employees (lower(login_id)) where login_id is not null and login_id <> '';

create or replace function login_email(lid text) returns text
language sql stable security definer set search_path = public as $$
  select email from employees
  where lower(login_id) = lower(trim(lid)) and coalesce(email, '') <> '' and leave_date is null
  limit 1
$$;
revoke all on function login_email(text) from public;
grant execute on function login_email(text) to anon, authenticated;
