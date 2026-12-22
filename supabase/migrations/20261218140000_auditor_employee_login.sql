create or replace function public.get_auditor_login_email(p_employee_id text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    v_count integer;
    v_name text;
begin
    if nullif(btrim(p_employee_id), '') is null then
        raise exception 'An Employee ID is required';
    end if;

    select count(*), min(auditor.name)
    into v_count, v_name
    from public.auditors as auditor
    where auditor.active
      and btrim(auditor.employee_id) = btrim(p_employee_id);

    if v_count <> 1 then
        raise exception 'No unique active Auditor matches this Employee ID';
    end if;

    return lower(regexp_replace(btrim(v_name), '\s+', '.', 'g'))
        || '@shopfloor.com';
end;
$$;

revoke all on function public.get_auditor_login_email(text)
    from public, anon, authenticated;
grant execute on function public.get_auditor_login_email(text)
    to anon, authenticated;
