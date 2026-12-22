create table if not exists public.data_version (
    id integer primary key check (id = 1),
    version bigint not null default 1,
    updated_at timestamptz not null default now(),
    last_txid bigint
);

alter table public.data_version
    add column if not exists last_txid bigint;

alter table public.data_version enable row level security;
drop policy if exists data_version_read on public.data_version;
create policy data_version_read
    on public.data_version for select to anon, authenticated
    using (true);

insert into public.data_version (id, version)
values (1, 1)
on conflict (id) do nothing;

revoke all on table public.data_version from public, anon, authenticated;
grant select on table public.data_version to anon, authenticated;

create or replace function public.bump_report_data_version()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    update public.data_version
    set version = version + 1,
        updated_at = pg_catalog.clock_timestamp(),
        last_txid = pg_catalog.txid_current()
    where id = 1
      and last_txid is distinct from pg_catalog.txid_current();
end;
$$;

create or replace function public.bump_report_data_version_for_audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    should_bump boolean := false;
begin
    if tg_op = 'DELETE' then
        should_bump := old.workflow_status <> 'draft';
    elsif tg_op = 'INSERT' then
        should_bump := new.workflow_status <> 'draft';
    else
        should_bump := old.workflow_status <> 'draft'
            or new.workflow_status <> 'draft';
    end if;

    if should_bump then
        perform public.bump_report_data_version();
    end if;
    return null;
end;
$$;

create or replace function public.bump_report_data_version_from_audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_audit_id uuid;
begin
    if tg_op = 'DELETE' then
        v_audit_id := old.audit_id;
    else
        v_audit_id := new.audit_id;
    end if;

    if exists (
        select 1
        from public.audits as audit
        where audit.id = v_audit_id
          and audit.workflow_status <> 'draft'
    ) then
        perform public.bump_report_data_version();
    end if;
    return null;
end;
$$;

create or replace function public.bump_report_data_version_for_attachment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_audit_id uuid;
    v_visible boolean := false;
begin
    if tg_op in ('UPDATE', 'DELETE')
        and coalesce(old.deletion_status, 'active') = 'active' then
        v_audit_id := old.audit_id;
        v_visible := true;
    end if;

    if tg_op in ('INSERT', 'UPDATE')
        and coalesce(new.deletion_status, 'active') = 'active' then
        v_audit_id := new.audit_id;
        v_visible := true;
    end if;

    if v_visible and exists (
        select 1
        from public.audits as audit
        where audit.id = v_audit_id
          and audit.workflow_status <> 'draft'
    ) then
        perform public.bump_report_data_version();
    end if;
    return null;
end;
$$;

create or replace function public.bump_report_data_version_statement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    perform public.bump_report_data_version();
    return null;
end;
$$;

revoke all on function public.bump_report_data_version() from public, anon, authenticated;
revoke all on function public.bump_report_data_version_for_audit() from public, anon, authenticated;
revoke all on function public.bump_report_data_version_from_audit() from public, anon, authenticated;
revoke all on function public.bump_report_data_version_for_attachment() from public, anon, authenticated;
revoke all on function public.bump_report_data_version_statement() from public, anon, authenticated;

drop trigger if exists data_version_audits_trigger on public.audits;
create trigger data_version_audits_trigger
after insert or update or delete on public.audits
for each row execute function public.bump_report_data_version_for_audit();

drop trigger if exists data_version_audit_scores_trigger on public.audit_scores;
create trigger data_version_audit_scores_trigger
after insert or update or delete on public.audit_scores
for each row execute function public.bump_report_data_version_from_audit();

drop trigger if exists data_version_audit_topic_notes_trigger on public.audit_topic_notes;
create trigger data_version_audit_topic_notes_trigger
after insert or update or delete on public.audit_topic_notes
for each row execute function public.bump_report_data_version_from_audit();

drop trigger if exists data_version_action_plans_trigger on public.action_plans;
create trigger data_version_action_plans_trigger
after insert or update or delete on public.action_plans
for each row execute function public.bump_report_data_version_from_audit();

drop trigger if exists data_version_audit_attachments_trigger on public.audit_attachments;
create trigger data_version_audit_attachments_trigger
after insert or update or delete on public.audit_attachments
for each row execute function public.bump_report_data_version_for_attachment();

drop trigger if exists data_version_assessment_criteria_trigger on public.assessment_criteria;
create trigger data_version_assessment_criteria_trigger
after insert or update or delete on public.assessment_criteria
for each statement execute function public.bump_report_data_version_statement();

drop trigger if exists data_version_assessment_versions_trigger on public.assessment_versions;
create trigger data_version_assessment_versions_trigger
after insert or update or delete on public.assessment_versions
for each statement execute function public.bump_report_data_version_statement();

drop trigger if exists data_version_lines_trigger on public.lines;
create trigger data_version_lines_trigger
after insert or update or delete on public.lines
for each statement execute function public.bump_report_data_version_statement();

drop trigger if exists data_version_auditors_trigger on public.auditors;
create trigger data_version_auditors_trigger
after insert or update or delete on public.auditors
for each statement execute function public.bump_report_data_version_statement();

create or replace function public.get_data_version()
returns bigint
language sql
stable
security invoker
set search_path = ''
as $$
    select version
    from public.data_version
    where id = 1;
$$;

create or replace function public.get_public_startup_bundle()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
    select jsonb_build_object(
        'version', (
            select version
            from public.data_version
            where id = 1
        ),
        'latest_date', (
            select max(audit.assessment_date)::text
            from public.audits as audit
            where audit.workflow_status <> 'draft'
        ),
        'report_line_scope', coalesce((
            select jsonb_agg(to_jsonb(scope) order by scope.line_snapshot)
            from public.public_report_line_scope as scope
        ), '[]'::jsonb),
        'assessment_line_choices', coalesce((
            select jsonb_agg(to_jsonb(choice) order by choice.bu, choice.name)
            from public.public_assessment_line_choices as choice
        ), '[]'::jsonb),
        'criteria', coalesce((
            select jsonb_agg(to_jsonb(criteria) order by
                criteria.assessment_version_id,
                criteria.topic_no,
                criteria.sub_no)
            from public.public_assessment_structure as criteria
            where criteria.assessment_version_id = (
                select latest.assessment_version_id
                from public.public_assessment_structure as latest
                order by latest.published_at desc
                limit 1
            )
        ), '[]'::jsonb)
    );
$$;

create or replace function public.get_role_startup_bundle()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
    select jsonb_build_object(
        'lines', coalesce((
            select jsonb_agg(to_jsonb(line_row) order by line_row.bu, line_row.name)
            from (
                select line.id, line.bu, line.name, line.leader, line.h1, line.active
                from public.lines as line
                where (select auth.uid()) is not null
            ) as line_row
        ), '[]'::jsonb),
        'auditors', coalesce((
            select jsonb_agg(to_jsonb(auditor_row) order by auditor_row.bu, auditor_row.name)
            from (
                select auditor.id, auditor.bu, auditor.name, auditor.position,
                       auditor.employee_id, auditor.active
                from public.auditors as auditor
                where (select auth.uid()) is not null
            ) as auditor_row
        ), '[]'::jsonb)
    );
$$;

create or replace function public.get_startup_bundle()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
    select public.get_public_startup_bundle()
        || public.get_role_startup_bundle();
$$;

create or replace function public.get_report_snapshot(
    p_from date,
    p_to date,
    p_summary boolean default false
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
    if p_from is null or p_to is null then
        raise exception 'Report snapshot requires from and to dates';
    end if;
    if p_from > p_to or p_to - p_from > 92 then
        raise exception 'Report snapshot range must be at most 92 days';
    end if;

    return (
        with report_audits as (
            select
                audit.id as database_id,
                audit.source_id,
                audit.assessment_version_id,
                audit.assessment_date,
                audit.source_timestamp,
                audit.audit_type,
                audit.line_snapshot,
                audit.style,
                audit.external_source,
                audit.kpi_values
            from public.audits as audit
            where audit.workflow_status <> 'draft'
              and audit.assessment_date >= p_from
              and audit.assessment_date <= p_to
        ),
        criteria as (
            select
                criteria.assessment_version_id,
                criteria.published_at,
                criteria.item_id,
                criteria.section_code,
                criteria.topic_no,
                criteria.sub_no,
                criteria.topic_points,
                criteria.sub_count,
                criteria.sub_points
            from public.public_assessment_structure as criteria
            where criteria.assessment_version_id in (
                select distinct audit.assessment_version_id
                from report_audits as audit
            )
        ),
        scores as (
            select
                score.audit_id,
                score.assessment_version_id,
                score.item_id,
                score.score
            from public.audit_scores as score
            join report_audits as audit
              on audit.database_id = score.audit_id
        ),
        notes as (
            select note.audit_id, note.topic_no, note.note
            from public.audit_topic_notes as note
            join report_audits as audit
              on audit.database_id = note.audit_id
        ),
        actions as (
            select
                action.id,
                action.audit_id,
                action.topic_no,
                action.owner,
                action.note,
                action.due_date,
                action.by_snapshot,
                action.action_text,
                action.after_references,
                action.source_updated_at,
                action.status
            from public.action_plans as action
            join report_audits as audit
              on audit.database_id = action.audit_id
        ),
        attachments as (
            select
                attachment.audit_id,
                attachment.topic_no,
                attachment.action_plan_id,
                attachment.source_reference,
                attachment.bucket_name,
                attachment.object_path,
                attachment.mime_type,
                attachment.deletion_status
            from public.audit_attachments as attachment
            join report_audits as audit
              on audit.database_id = attachment.audit_id
            where attachment.deletion_status is null
               or attachment.deletion_status = 'active'
        )
        select jsonb_build_object(
            'version', (
                select version
                from public.data_version
                where id = 1
            ),
            'from', p_from,
            'to', p_to,
            'summary', p_summary,
            'audits', coalesce((
                select jsonb_agg(to_jsonb(audit) order by
                    audit.assessment_date,
                    audit.database_id)
                from report_audits as audit
            ), '[]'::jsonb),
            'criteria', coalesce((
                select jsonb_agg(to_jsonb(criteria) order by
                    criteria.assessment_version_id,
                    criteria.topic_no,
                    criteria.sub_no)
                from criteria
            ), '[]'::jsonb),
            'scores', coalesce((
                select jsonb_agg(to_jsonb(score) order by
                    score.audit_id,
                    score.item_id)
                from scores as score
            ), '[]'::jsonb),
            'notes', case
                when p_summary then '[]'::jsonb
                else coalesce((
                    select jsonb_agg(to_jsonb(note) order by
                        note.audit_id,
                        note.topic_no)
                    from notes as note
                ), '[]'::jsonb)
            end,
            'actions', case
                when p_summary then '[]'::jsonb
                else coalesce((
                    select jsonb_agg(to_jsonb(action) order by
                        action.audit_id,
                        action.topic_no,
                        action.id)
                    from actions as action
                ), '[]'::jsonb)
            end,
            'attachments', case
                when p_summary then '[]'::jsonb
                else coalesce((
                    select jsonb_agg(to_jsonb(attachment) order by
                        attachment.audit_id,
                        attachment.topic_no,
                        attachment.object_path)
                    from attachments as attachment
                ), '[]'::jsonb)
            end
        ));
    end;
$$;

revoke all on function public.get_data_version() from public, anon, authenticated;
grant execute on function public.get_data_version() to anon, authenticated;

revoke all on function public.get_public_startup_bundle() from public, anon, authenticated;
grant execute on function public.get_public_startup_bundle() to anon, authenticated;

revoke all on function public.get_role_startup_bundle() from public, anon, authenticated;
grant execute on function public.get_role_startup_bundle() to authenticated;

revoke all on function public.get_startup_bundle() from public, anon, authenticated;
grant execute on function public.get_startup_bundle() to authenticated;

revoke all on function public.get_report_snapshot(date, date, boolean) from public, anon, authenticated;
grant execute on function public.get_report_snapshot(date, date, boolean) to anon, authenticated;
