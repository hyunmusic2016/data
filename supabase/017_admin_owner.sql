-- 017: 행정 직원도 원장님과 같은 권한 (직원명부 직명에 '행정'이 있으면 원장님처럼 저장·설정 가능)
create or replace function is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff where id = auth.uid() and active and role = 'owner')
      or exists (select 1 from staff s join employees e on e.user_id = s.id
                 where s.id = auth.uid() and s.active and '행정' = any(e.titles))
$$;
grant execute on function is_owner() to authenticated;
