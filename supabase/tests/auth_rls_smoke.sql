begin;

insert into auth.users (
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
)
values
    (
        '10000000-0000-4000-8000-000000000001',
        'authenticated',
        'authenticated',
        'rls-auditor-1@example.invalid',
        '',
        now(),
        '{}'::jsonb,
        '{}'::jsonb,
        now(),
        now()
    ),
    (
        '10000000-0000-4000-8000-000000000002',
        'authenticated',
        'authenticated',
        'rls-auditor-2@example.invalid',
        '',
        now(),
        '{}'::jsonb,
        '{}'::jsonb,
        now(),
        now()
    ),
    (
        '10000000-0000-4000-8000-000000000003',
        'authenticated',
        'authenticated',
        'rls-admin@example.invalid',
        '',
        now(),
        '{}'::jsonb,
        '{}'::jsonb,
        now(),
        now()
    );

insert into public.assessment_versions (id, source_name)
values ('rls-smoke-v1', 'RLS smoke test');

insert into public.assessment_criteria (
    assessment_version_id,
    item_id,
    section_code,
    topic_no,
    sub_no,
    topic_title,
    topic_subtitle,
    criterion,
    topic_points,
    sub_count,
    sub_points
)
values (
    'rls-smoke-v1',
    'rls-smoke-item-1',
    'test',
    1,
    1,
    'RLS topic',
    'RLS subsection',
    'RLS criterion',
    1,
    1,
    1
);

update public.assessment_versions
set published_at = now()
where id = 'rls-smoke-v1';

insert into public.lines (id, bu, name, active)
values
    ('20000000-0000-4000-8000-000000000001', 'RLS', 'RLS test line', true),
    ('20000000-0000-4000-8000-000000000002', 'RLS', 'RLS inactive line', false),
    ('20000000-0000-4000-8000-000000000003', 'RLS', 'RLS unobserved line', true);

insert into public.auditors (id, bu, name, position)
values
    ('30000000-0000-4000-8000-000000000001', 'RLS', 'RLS Auditor One', 'Tester'),
    ('30000000-0000-4000-8000-000000000002', 'RLS', 'RLS Auditor Two', 'Tester');

insert into public.app_user_roles (user_id, role, auditor_id)
values
    (
        '10000000-0000-4000-8000-000000000001',
        'auditor',
        '30000000-0000-4000-8000-000000000001'
    ),
    (
        '10000000-0000-4000-8000-000000000002',
        'auditor',
        '30000000-0000-4000-8000-000000000002'
    ),
    (
        '10000000-0000-4000-8000-000000000003',
        'admin',
        null
    );

insert into public.audits (
    id,
    source_system,
    source_id,
    source_file,
    assessment_version_id,
    assessment_date,
    audit_type,
    line_id,
    line_snapshot,
    auditor_snapshot
)
values (
    '40000000-0000-4000-8000-000000000001',
    'rls-smoke',
    'existing-audit',
    'rls-smoke.sql',
    'rls-smoke-v1',
    date '2026-12-17',
    'Self',
    '20000000-0000-4000-8000-000000000001',
    'RLS test line',
    'RLS Auditor One'
);

insert into public.audits (
    id,
    source_system,
    source_id,
    source_file,
    assessment_version_id,
    assessment_date,
    audit_type,
    line_id,
    line_snapshot,
    auditor_snapshot,
    workflow_status
)
values (
    '40000000-0000-4000-8000-000000000004',
    'rls-smoke',
    'inactive-line-audit',
    'rls-smoke.sql',
    'rls-smoke-v1',
    date '2026-12-17',
    'Self',
    '20000000-0000-4000-8000-000000000002',
    'RLS inactive line',
    'RLS Auditor One',
    'submitted'
);

insert into public.audit_scores (
    audit_id,
    assessment_version_id,
    item_id,
    score
)
values (
    '40000000-0000-4000-8000-000000000001',
    'rls-smoke-v1',
    'rls-smoke-item-1',
    1
);

insert into public.action_plans (
    id,
    source_key,
    audit_id,
    topic_no,
    owner,
    action_text,
    status
)
values (
    '50000000-0000-4000-8000-000000000001',
    'rls-smoke-action',
    '40000000-0000-4000-8000-000000000001',
    1,
    'RLS Tester',
    'RLS smoke action',
    'Open'
);

set local role anon;

do $$
begin
    if not has_column_privilege('anon', 'public.audits', 'auditor_snapshot', 'select') then
        raise exception 'Viewer cannot read Auditor name snapshots from public audits';
    end if;

    if not exists (
        select 1
        from public.audits
        where source_id = 'existing-audit'
          and auditor_snapshot = 'RLS Auditor One'
    ) then
        raise exception 'Viewer cannot read the Auditor name on a public audit';
    end if;

    if has_table_privilege('anon', 'public.audit_auditors', 'select') then
        raise exception 'Viewer can read Auditor names through audit_auditors';
    end if;

    if exists (select 1 from public.auditors) then
        raise exception 'Viewer can read the Auditor roster';
    end if;

    if exists (select 1 from public.assessment_criteria) then
        raise exception 'Viewer can read assessment criteria';
    end if;

    if exists (select 1 from public.lines) then
        raise exception 'Viewer can read the Line Model';
    end if;

    if not exists (
        select 1 from public.public_assessment_line_choices
        where bu = 'RLS'
          and name = 'RLS unobserved line'
    ) then
        raise exception 'Viewer cannot see an active line before its first Audit';
    end if;

    if exists (
        select 1 from public.public_assessment_line_choices
        where bu = 'RLS'
          and name = 'RLS inactive line'
    ) then
        raise exception 'Viewer can see an inactive line in assessment choices';
    end if;

    if not exists (
        select 1 from public.public_report_line_scope
        where line_snapshot = 'RLS test line'
          and is_kpi
    ) then
        raise exception 'Viewer cannot read KPI classification for an audited line';
    end if;

    if not exists (
        select 1 from public.public_report_line_scope
        where line_snapshot = 'RLS inactive line'
          and not is_kpi
    ) then
        raise exception 'Viewer cannot read non-KPI classification for an audited line';
    end if;

    if exists (
        select 1 from public.public_report_line_scope
        where line_snapshot = 'RLS unobserved line'
    ) then
        raise exception 'Viewer can discover an unobserved Line Model entry';
    end if;

    if not exists (
        select 1 from public.audits
        where id = '40000000-0000-4000-8000-000000000001'
    ) then
        raise exception 'Viewer cannot read audit reports';
    end if;

    begin
        insert into public.audits (
            source_system,
            source_id,
            source_file,
            assessment_version_id,
            assessment_date,
            audit_type,
            line_snapshot,
            auditor_snapshot
        )
        values (
            'rls-smoke',
            'anonymous-write',
            'rls-smoke.sql',
            'rls-smoke-v1',
            date '2026-12-17',
            'Self',
            'RLS test line',
            'Unauthenticated'
        );
        raise exception 'Viewer unexpectedly inserted an audit';
    exception
        when insufficient_privilege then null;
    end;
end;
$$;

reset role;
set local role authenticated;
select set_config(
    'request.jwt.claim.sub',
    '10000000-0000-4000-8000-000000000001',
    true
);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
    'request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',
    true
);

do $$
declare
    inserted_audit_id uuid := '40000000-0000-4000-8000-000000000002';
    changed_rows integer;
begin
    if not public.has_app_role('auditor') then
        raise exception 'Auditor role was not resolved from the account mapping';
    end if;

    if not exists (
        select 1 from public.auditors
        where id = '30000000-0000-4000-8000-000000000001'
          and name = 'RLS Auditor One'
    ) then
        raise exception 'An Auditor cannot read the roster needed for their account';
    end if;

    if not exists (
        select 1 from public.assessment_criteria
        where assessment_version_id = 'rls-smoke-v1'
          and item_id = 'rls-smoke-item-1'
    ) then
        raise exception 'An Auditor cannot read assessment criteria';
    end if;

    if not exists (
        select 1 from public.lines
        where id = '20000000-0000-4000-8000-000000000001'
    ) then
        raise exception 'An Auditor cannot read the Line Model';
    end if;

    insert into public.audits (
        id,
        source_system,
        source_id,
        source_file,
        assessment_version_id,
        assessment_date,
        audit_type,
        line_id,
        line_snapshot,
        auditor_snapshot,
        created_by,
        workflow_status
    )
    values (
        inserted_audit_id,
        'rls-smoke',
        'auditor-created-audit',
        'rls-smoke.sql',
        'rls-smoke-v1',
        date '2026-12-17',
        'Self',
        '20000000-0000-4000-8000-000000000001',
        'RLS test line',
        'RLS Auditor One',
        auth.uid(),
        'draft'
    );

    insert into public.audit_auditors (
        audit_id,
        auditor_id,
        auditor_name_snapshot
    )
    values (
        inserted_audit_id,
        '30000000-0000-4000-8000-000000000001',
        'Spoofed Auditor Name'
    );

    if not exists (
        select 1
        from public.audits
        where id = inserted_audit_id
          and auditor_snapshot = 'RLS Auditor One'
    ) then
        raise exception 'Auditor snapshot was not derived from the roster';
    end if;

    update public.audits
    set auditor_snapshot = 'Free-text Auditor Name'
    where id = inserted_audit_id;
    if not exists (
        select 1
        from public.audits
        where id = inserted_audit_id
          and auditor_snapshot = 'RLS Auditor One'
    ) then
        raise exception 'Auditor changed the roster-derived snapshot';
    end if;

    insert into public.audit_scores (
        audit_id,
        assessment_version_id,
        item_id,
        score
    )
    values (
        inserted_audit_id,
        'rls-smoke-v1',
        'rls-smoke-item-1',
        1
    );

    insert into public.audits (
        id,
        source_system,
        source_id,
        source_file,
        assessment_version_id,
        assessment_date,
        audit_type,
        line_id,
        line_snapshot,
        auditor_snapshot,
        created_by,
        workflow_status
    )
    values (
        '40000000-0000-4000-8000-000000000003',
        'rls-smoke',
        'draft-without-auditor',
        'rls-smoke.sql',
        'rls-smoke-v1',
        date '2026-12-17',
        'Self',
        '20000000-0000-4000-8000-000000000001',
        'RLS test line',
        'Must be derived',
        auth.uid(),
        'draft'
    );

    begin
        update public.audits
        set workflow_status = 'submitted'
        where id = '40000000-0000-4000-8000-000000000003';
        raise exception 'An audit without a roster Auditor was submitted';
    exception
        when raise_exception then
            if sqlerrm <> 'An audit needs at least one roster Auditor before submission' then
                raise;
            end if;
    end;

    if not exists (
        select 1 from public.audits
        where id = '40000000-0000-4000-8000-000000000003'
          and workflow_status = 'draft'
    ) then
        raise exception 'An audit without a roster Auditor did not remain a Draft';
    end if;
end;
$$;

reset role;
set local role anon;
do $$
begin
    if exists (
        select 1 from public.audits
        where id in (
            '40000000-0000-4000-8000-000000000002',
            '40000000-0000-4000-8000-000000000003'
        )
    ) then
        raise exception 'Viewer can see a Draft audit';
    end if;

    if exists (
        select 1 from public.audit_scores
        where audit_id = '40000000-0000-4000-8000-000000000002'
    ) then
        raise exception 'Viewer can see scores from a Draft audit';
    end if;

    if not exists (
        select 1 from public.audits
        where id = '40000000-0000-4000-8000-000000000001'
    ) then
        raise exception 'Viewer cannot see a submitted report';
    end if;
end;
$$;

reset role;
set local role authenticated;
select set_config(
    'request.jwt.claim.sub',
    '10000000-0000-4000-8000-000000000002',
    true
);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
    'request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}',
    true
);

do $$
declare
    changed_rows integer;
begin
    if exists (
        select 1 from public.audits
        where id = '40000000-0000-4000-8000-000000000002'
    ) then
        raise exception 'An Auditor can read another account''s Draft';
    end if;

    update public.audits
    set assessment_date = date '2026-12-16'
    where id = '40000000-0000-4000-8000-000000000002';
    get diagnostics changed_rows = row_count;
    if changed_rows <> 0 then
        raise exception 'An Auditor changed another account''s Draft';
    end if;
end;
$$;

reset role;
set local role authenticated;
select set_config(
    'request.jwt.claim.sub',
    '10000000-0000-4000-8000-000000000001',
    true
);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
    'request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',
    true
);

do $$
declare
    inserted_audit_id uuid := '40000000-0000-4000-8000-000000000002';
    changed_rows integer;
begin
    update public.audits
    set workflow_status = 'submitted'
    where id = inserted_audit_id;
    get diagnostics changed_rows = row_count;
    if changed_rows <> 1 then
        raise exception 'Auditor could not submit their own Draft';
    end if;

    update public.audits
    set assessment_date = date '2026-12-16'
    where id = inserted_audit_id;
    get diagnostics changed_rows = row_count;
    if changed_rows <> 0 then
        raise exception 'Auditor edited an audit after submission';
    end if;

    update public.audits
    set assessment_date = date '2026-12-16'
    where id = '40000000-0000-4000-8000-000000000001';
    get diagnostics changed_rows = row_count;
    if changed_rows <> 0 then
        raise exception 'Auditor edited another account''s audit';
    end if;

    begin
        insert into public.app_user_roles (user_id, role, auditor_id)
        values (auth.uid(), 'admin', null);
        raise exception 'Auditor unexpectedly granted themselves Admin';
    exception
        when insufficient_privilege then null;
    end;
end;
$$;

reset role;
set local role authenticated;
select set_config(
    'request.jwt.claim.sub',
    '10000000-0000-4000-8000-000000000003',
    true
);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
    'request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}',
    true
);

do $$
declare
    changed_rows integer;
begin
    if not public.has_app_role('admin') then
        raise exception 'Admin role was not resolved from the account mapping';
    end if;

    update public.audits
    set workflow_status = 'reopened',
        reopen_reason = 'RLS smoke test'
    where id = '40000000-0000-4000-8000-000000000001';
    get diagnostics changed_rows = row_count;
    if changed_rows <> 1 then
        raise exception 'Admin could not reopen a submitted audit';
    end if;

    update public.audit_scores
    set score = 0
    where audit_id = '40000000-0000-4000-8000-000000000001'
      and item_id = 'rls-smoke-item-1';
    get diagnostics changed_rows = row_count;
    if changed_rows <> 1 then
        raise exception 'Admin could not update a submitted audit score after reopening';
    end if;

    update public.action_plans
    set status = 'Completed'
    where id = '50000000-0000-4000-8000-000000000001';
    get diagnostics changed_rows = row_count;
    if changed_rows <> 1 then
        raise exception 'Admin could not update an Action Plan';
    end if;

    if not exists (
        select 1
        from public.audit_workflow_history
        where audit_id = '40000000-0000-4000-8000-000000000001'
          and event_type = 'reopened'
          and reason = 'RLS smoke test'
          and actor_id = auth.uid()
    ) then
        raise exception 'Reopening an audit did not record its actor and reason';
    end if;

    if not exists (
        select 1
        from public.audit_change_history
        where audit_id = '40000000-0000-4000-8000-000000000001'
          and entity_type = 'audit_scores'
          and operation = 'update'
          and previous_values ->> 'score' = '1'
          and new_values ->> 'score' = '0'
          and actor_id = auth.uid()
    ) then
        raise exception 'Audit score changes were not recorded';
    end if;

    if not exists (
        select 1
        from public.action_plan_history
        where action_plan_id = '50000000-0000-4000-8000-000000000001'
          and event_type = 'update'
          and previous_values ->> 'status' = 'Open'
          and new_values ->> 'status' = 'Completed'
          and actor_name_snapshot = 'rls-admin@example.invalid'
    ) then
        raise exception 'Action Plan changes were not recorded';
    end if;
end;
$$;

rollback;
