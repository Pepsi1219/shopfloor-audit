do $$
declare
    admin_user_id constant uuid := 'b2dcc384-8810-4ba5-9058-9d0de93fbfa2';
begin
    if not exists (
        select 1
        from auth.users as auth_user
        where auth_user.id = admin_user_id
          and lower(auth_user.email) = 'admin@shopfloor.com'
          and auth_user.email_confirmed_at is not null
    ) then
        raise exception 'The confirmed Supabase Auth account admin@shopfloor.com was not found at the expected user ID';
    end if;

    insert into public.app_user_roles (user_id, role, auditor_id, is_active)
    values (admin_user_id, 'admin', null, true)
    on conflict (user_id, role)
    do update set is_active = true;
end;
$$;
