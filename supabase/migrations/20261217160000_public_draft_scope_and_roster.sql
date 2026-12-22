4create function public.is_public_audit(p_audit_id uuid)
r4
eturns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.audits as audit
        where audit.id = p_audit_id
          and audit.workflow_status <> 'draft'
    );
$$;

create function public.can_view_audit(p_audit_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select public.has_app_role('admin')
        or public.owns_audit(p_audit_id)
        or public.is_public_audit(p_audit_id);
$$;

create function public.canonicalize_audit_auditor_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if exists (
        select 1
        from public.audit_auditors as audit_auditor
        where audit_auditor.audit_id = new.id
    ) then
        select coalesce(
            string_agg(
                audit_auditor.auditor_name_snapshot,
                ', ' order by audit_auditor.is_primary desc, auditor.name
            ),
            ''
        )
        into new.auditor_snapshot
        from public.audit_auditors as audit_auditor
        join public.auditors as auditor on auditor.id = audit_auditor.auditor_id
        where audit_auditor.audit_id = new.id;
    elsif tg_op = 'INSERT' and (select auth.uid()) is not null then
        new.auditor_snapshot := '';
    elsif tg_op = 'UPDATE' and new.created_by is not null then
        new.auditor_snapshot := '';
    elsif tg_op = 'UPDATE' then
        new.auditor_snapshot := old.auditor_snapshot;
    end if;

    return new;
end;
$$;

create function public.normalize_audit_auditor_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    auditor_name text;
    auditor_is_active boolean;
begin
    select auditor.name, auditor.active
    into auditor_name, auditor_is_active
    from public.auditors as auditor
    where auditor.id = new.auditor_id;

    if not found then
        raise exception 'The selected Auditor is not in the roster';
    end if;

    if (select auth.uid()) is not null
        and public.has_app_role('auditor')
        and not auditor_is_active then
        raise exception 'Inactive Auditors cannot be selected for a new assessment';
    end if;

    if (select auth.uid()) is not null then
        new.auditor_name_snapshot := auditor_name;
    end if;

    return new;
end;
$$;

create function public.sync_audit_auditor_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    target_audit_id uuid;
    snapshot_value text;
begin
    if tg_op = 'DELETE' then
        target_audit_id := old.audit_id;
    else
        target_audit_id := new.audit_id;
    end if;

    select coalesce(
        string_agg(
            audit_auditor.auditor_name_snapshot,
            ', ' order by audit_auditor.is_primary desc, auditor.name
        ),
        ''
    )
    into snapshot_value
    from public.audit_auditors as audit_auditor
    join public.auditors as auditor on auditor.id = audit_auditor.auditor_id
    where audit_auditor.audit_id = target_audit_id;

    update public.audits as audit
    set auditor_snapshot = snapshot_value
    where audit.id = target_audit_id
      and audit.created_by is not null
      and audit.auditor_snapshot is distinct from snapshot_value;

    if tg_op = 'DELETE' then
        return old;
    end if;
    return new;
end;
$$;

create trigger audits_auditor_snapshot
before insert or update of auditor_snapshot, created_by on public.audits
for each row execute function public.canonicalize_audit_auditor_snapshot();

create trigger audit_auditors_normalize_snapshot
before insert or update of auditor_id, auditor_name_snapshot on public.audit_auditors
for each row execute function public.normalize_audit_auditor_snapshot();

create trigger audit_auditors_sync_snapshot
after insert or update or delete on public.audit_auditors
for each row execute function public.sync_audit_auditor_snapshot();

create or replace function public.enforce_audit_workflow()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    is_admin boolean := public.has_app_role('admin');
    is_auditor boolean := public.has_app_role('auditor');
begin
    if (select auth.uid()) is null then
        return new;
    end if;

    if tg_op = 'INSERT' then
        if is_admin then
            new.created_by := coalesce(new.created_by, (select auth.uid()));
        elsif is_auditor
            and new.created_by = (select auth.uid())
            and new.workflow_status = 'draft' then
            null;
        else
            raise exception 'Only an Auditor or Admin can create an audit';
        end if;

        if new.workflow_status = 'submitted' then
            if new.created_by is not null and not exists (
                select 1
                from public.audit_auditors as audit_auditor
                where audit_auditor.audit_id = new.id
            ) then
                raise exception 'An audit needs at least one roster Auditor before submission';
            end if;
            new.submitted_at := coalesce(new.submitted_at, now());
        end if;
        return new;
    end if;

    if new.created_by is distinct from old.created_by then
        raise exception 'The audit creator cannot be changed';
    end if;

    if is_admin then
        if old.workflow_status is distinct from new.workflow_status then
            if old.workflow_status = 'submitted' and new.workflow_status = 'reopened' then
                if nullif(btrim(new.reopen_reason), '') is null then
                    raise exception 'A reason is required to reopen a submitted audit';
                end if;
                new.reopened_at := now();
                new.reopened_by := (select auth.uid());
            elsif old.workflow_status in ('draft', 'reopened')
                and new.workflow_status = 'submitted' then
                if new.created_by is not null
                    and not exists (
                        select 1
                        from public.audit_auditors as audit_auditor
                        where audit_auditor.audit_id = new.id
                    ) then
                    raise exception 'An audit needs at least one roster Auditor before submission';
                end if;
                new.submitted_at := now();
            else
                raise exception 'Invalid audit workflow transition';
            end if;
        end if;
        return new;
    end if;

    if not is_auditor
        or old.created_by is distinct from (select auth.uid())
        or old.workflow_status not in ('draft', 'reopened') then
        raise exception 'Auditors can only edit their own Draft or reopened audits';
    end if;

    if new.workflow_status not in ('draft', 'reopened', 'submitted') then
        raise exception 'Invalid audit workflow transition';
    end if;

    if new.reopened_at is distinct from old.reopened_at
        or new.reopened_by is distinct from old.reopened_by
        or new.reopen_reason is distinct from old.reopen_reason then
        raise exception 'Only an Admin can reopen an audit';
    end if;

    if new.workflow_status = 'submitted'
        and old.workflow_status in ('draft', 'reopened') then
        if new.created_by is not null and not exists (
            select 1
            from public.audit_auditors as audit_auditor
            where audit_auditor.audit_id = new.id
        ) then
            raise exception 'An audit needs at least one roster Auditor before submission';
        end if;
        new.submitted_at := now();
    end if;

    return new;
end;
$$;

revoke all on function public.is_public_audit(uuid) from public;
revoke all on function public.can_view_audit(uuid) from public;
grant execute on function public.is_public_audit(uuid) to anon, authenticated;
grant execute on function public.can_view_audit(uuid) to authenticated;

drop policy audits_read on public.audits;
create policy audits_public_read
    on public.audits for select to anon
    using (workflow_status <> 'draft');
create policy audits_authenticated_read
    on public.audits for select to authenticated
    using (public.can_view_audit(id));

drop policy audit_auditors_read on public.audit_auditors;
create policy audit_auditors_public_read
    on public.audit_auditors for select to anon
    using (public.is_public_audit(audit_id));
create policy audit_auditors_authenticated_read
    on public.audit_auditors for select to authenticated
    using (public.can_view_audit(audit_id));

drop policy audit_scores_read on public.audit_scores;
create policy audit_scores_public_read
    on public.audit_scores for select to anon
    using (public.is_public_audit(audit_id));
create policy audit_scores_authenticated_read
    on public.audit_scores for select to authenticated
    using (public.can_view_audit(audit_id));

drop policy audit_topic_notes_read on public.audit_topic_notes;
create policy audit_topic_notes_public_read
    on public.audit_topic_notes for select to anon
    using (public.is_public_audit(audit_id));
create policy audit_topic_notes_authenticated_read
    on public.audit_topic_notes for select to authenticated
    using (public.can_view_audit(audit_id));

drop policy action_plans_read on public.action_plans;
create policy action_plans_public_read
    on public.action_plans for select to anon
    using (public.is_public_audit(audit_id));
create policy action_plans_authenticated_read
    on public.action_plans for select to authenticated
    using (public.can_view_audit(audit_id));

drop policy audit_attachments_read on public.audit_attachments;
create policy audit_attachments_public_read
    on public.audit_attachments for select to anon
    using (public.is_public_audit(audit_id));
create policy audit_attachments_authenticated_read
    on public.audit_attachments for select to authenticated
    using (public.can_view_audit(audit_id));
