begin;

insert into public.auditors (
    id,
    bu,
    name,
    position,
    employee_id,
    active
)
values (
    'aaaaaa12-0000-4000-8000-000000000009',
    'P2',
    'Somporn Channgam',
    'Sewing manager',
    'aaaaaa12-69100099',
    true
);

set local role anon;

do $$
declare
    login_email text;
begin
    login_email := public.get_auditor_login_email('aaaaaa12-69100099');
    if login_email <> 'somporn.channgam@shopfloor.com' then
        raise exception 'Employee ID did not resolve to the expected email';
    end if;

    begin
        perform public.get_auditor_login_email('aaaaaa12-missing');
        raise exception 'Unknown Employee ID was accepted';
    exception
        when raise_exception then
            if sqlerrm <> 'No unique active Auditor matches this Employee ID' then
                raise;
            end if;
    end;
end;
$$;

rollback;
