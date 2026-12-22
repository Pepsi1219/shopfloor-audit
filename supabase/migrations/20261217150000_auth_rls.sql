create table public.app_user_roles (
    user_id uuid not null references auth.users (id) on delete cascade,
    role text not null check (role in ('auditor', 'admin')),
    auditor_id uuid references public.auditors (id),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    primary key (user_id, role),
    check (
        (role = 'auditor' and auditor_id is not null)
        or (role = 'admin' and auditor_id is null)
    )
);

create unique index app_user_roles_auditor_id_idx
    on public.app_user_roles (auditor_id)
    where role = 'auditor';

alter table public.audits
    add column created_by uuid references auth.users (id) on delete set null,
    add column workflow_status text not null default 'submitted'
        check (workflow_status in ('draft', 'submitted', 'reopened')),
    add column submitted_at timestamptz,
    add column reopened_at timestamptz,
    add column reopened_by uuid references auth.users (id) on delete set null,
    add column reopen_reason text not null default '';

create table public.audit_workflow_history (
    id uuid primary key default gen_random_uuid(),
    audit_id uuid not null references public.audits (id) on delete restrict,
    actor_id uuid references auth.users (id) on delete set null,
    event_type text not null check (event_type in ('created', 'updated', 'submitted', 'reopened')),
    previous_values jsonb,
    new_values jsonb,
    reason text not null default '',
    recorded_at timestamptz not null default now()
);

create index audit_workflow_history_audit_recorded_idx
    on public.audit_workflow_history (audit_id, recorded_at desc);

create function public.has_app_role(p_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.app_user_roles as user_role
        where user_role.user_id = (select auth.uid())
          and user_role.role = p_role
          and user_role.is_active
    );
$$;

create function public.owns_audit(p_audit_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.audits as audit
        where audit.id = p_audit_id
          and audit.created_by = (select auth.uid())
    );
$$;

create function public.can_edit_audit(p_audit_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select public.has_app_role('admin')
        or (
            public.has_app_role('auditor')
            and exists (
                select 1
                from public.audits as audit
                where audit.id = p_audit_id
                  and audit.created_by = (select auth.uid())
                  and audit.workflow_status in ('draft', 'reopened')
            )
        );
$$;

create function public.enforce_audit_workflow()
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
        new.submitted_at := now();
    end if;

    return new;
end;
$$;

create function public.record_audit_workflow_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    event_name text;
    event_reason text := '';
begin
    if tg_op = 'INSERT' then
        event_name := 'created';
        insert into public.audit_workflow_history (
            audit_id, actor_id, event_type, new_values
        )
        values (new.id, (select auth.uid()), event_name, to_jsonb(new));
        return new;
    end if;

    if old.workflow_status is distinct from new.workflow_status then
        event_name := new.workflow_status;
    else
        event_name := 'updated';
    end if;

    if event_name = 'reopened' then
        event_reason := new.reopen_reason;
    end if;

    insert into public.audit_workflow_history (
        audit_id, actor_id, event_type, previous_values, new_values, reason
    )
    values (
        new.id,
        (select auth.uid()),
        event_name,
        to_jsonb(old),
        to_jsonb(new),
        event_reason
    );

    return new;
end;
$$;

create trigger audits_enforce_workflow
before insert or update on public.audits
for each row execute function public.enforce_audit_workflow();

create trigger audits_record_workflow_change
after insert or update on public.audits
for each row execute function public.record_audit_workflow_change();

alter table public.app_user_roles enable row level security;
alter table public.audit_workflow_history enable row level security;
alter table public.action_plan_history enable row level security;

revoke all on table
    public.assessment_versions,
    public.assessment_criteria,
    public.lines,
    public.auditors,
    public.audits,
    public.audit_auditors,
    public.audit_scores,
    public.audit_topic_notes,
    public.action_plans,
    public.action_plan_history,
    public.audit_attachments,
    public.audit_id_aliases,
    public.migration_import_state,
    public.app_user_roles,
    public.audit_workflow_history
from anon, authenticated;

grant select on table
    public.assessment_versions,
    public.assessment_criteria,
    public.lines,
    public.auditors,
    public.audits,
    public.audit_auditors,
    public.audit_scores,
    public.audit_topic_notes,
    public.action_plans,
    public.audit_attachments
to anon, authenticated;

grant insert, update, delete on table
    public.assessment_versions,
    public.assessment_criteria,
    public.lines,
    public.auditors,
    public.audits,
    public.audit_auditors,
    public.audit_scores,
    public.audit_topic_notes,
    public.action_plans,
    public.audit_attachments,
    public.app_user_roles
to authenticated;

grant select on table
    public.action_plan_history,
    public.audit_id_aliases,
    public.migration_import_state,
    public.app_user_roles,
    public.audit_workflow_history
to authenticated;

revoke all on function public.has_app_role(text) from public;
revoke all on function public.owns_audit(uuid) from public;
revoke all on function public.can_edit_audit(uuid) from public;
grant execute on function public.has_app_role(text) to authenticated;
grant execute on function public.owns_audit(uuid) to authenticated;
grant execute on function public.can_edit_audit(uuid) to authenticated;

create policy assessment_versions_read
    on public.assessment_versions for select to anon, authenticated
    using (true);
create policy assessment_versions_admin_all
    on public.assessment_versions for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));

create policy assessment_criteria_read
    on public.assessment_criteria for select to anon, authenticated
    using (true);
create policy assessment_criteria_admin_all
    on public.assessment_criteria for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));

create policy lines_read
    on public.lines for select to anon, authenticated
    using (true);
create policy lines_admin_all
    on public.lines for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));

create policy auditors_read
    on public.auditors for select to anon, authenticated
    using (true);
create policy auditors_admin_all
    on public.auditors for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));

create policy audits_read
    on public.audits for select to anon, authenticated
    using (true);
create policy audits_admin_all
    on public.audits for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));
create policy audits_auditor_insert
    on public.audits for insert to authenticated
    with check (
        public.has_app_role('auditor')
        and created_by = (select auth.uid())
        and workflow_status = 'draft'
    );
create policy audits_auditor_update
    on public.audits for update to authenticated
    using (
        public.has_app_role('auditor')
        and created_by = (select auth.uid())
        and workflow_status in ('draft', 'reopened')
    )
    with check (
        public.has_app_role('auditor')
        and created_by = (select auth.uid())
        and workflow_status in ('draft', 'reopened', 'submitted')
    );
create policy audits_auditor_delete_draft
    on public.audits for delete to authenticated
    using (
        public.has_app_role('auditor')
        and created_by = (select auth.uid())
        and workflow_status = 'draft'
    );

create policy audit_auditors_read
    on public.audit_auditors for select to anon, authenticated
    using (true);
create policy audit_auditors_admin_all
    on public.audit_auditors for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));
create policy audit_auditors_auditor_edit
    on public.audit_auditors for all to authenticated
    using (public.can_edit_audit(audit_id))
    with check (public.can_edit_audit(audit_id));

create policy audit_scores_read
    on public.audit_scores for select to anon, authenticated
    using (true);
create policy audit_scores_admin_all
    on public.audit_scores for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));
create policy audit_scores_auditor_edit
    on public.audit_scores for all to authenticated
    using (public.can_edit_audit(audit_id))
    with check (public.can_edit_audit(audit_id));

create policy audit_topic_notes_read
    on public.audit_topic_notes for select to anon, authenticated
    using (true);
create policy audit_topic_notes_admin_all
    on public.audit_topic_notes for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));
create policy audit_topic_notes_auditor_edit
    on public.audit_topic_notes for all to authenticated
    using (public.can_edit_audit(audit_id))
    with check (public.can_edit_audit(audit_id));

create policy action_plans_read
    on public.action_plans for select to anon, authenticated
    using (true);
create policy action_plans_admin_all
    on public.action_plans for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));
create policy action_plans_auditor_edit
    on public.action_plans for all to authenticated
    using (public.can_edit_audit(audit_id))
    with check (public.can_edit_audit(audit_id));

create policy action_plan_history_owner_or_admin_read
    on public.action_plan_history for select to authenticated
    using (
        public.has_app_role('admin')
        or exists (
            select 1
            from public.action_plans as action_plan
            where action_plan.id = action_plan_history.action_plan_id
              and public.owns_audit(action_plan.audit_id)
        )
    );

create policy audit_attachments_read
    on public.audit_attachments for select to anon, authenticated
    using (true);
create policy audit_attachments_admin_all
    on public.audit_attachments for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));
create policy audit_attachments_auditor_edit
    on public.audit_attachments for all to authenticated
    using (public.can_edit_audit(audit_id))
    with check (public.can_edit_audit(audit_id));

create policy audit_id_aliases_admin_read
    on public.audit_id_aliases for select to authenticated
    using (public.has_app_role('admin'));
create policy migration_import_state_admin_read
    on public.migration_import_state for select to authenticated
    using (public.has_app_role('admin'));

create policy app_user_roles_read_self_or_admin
    on public.app_user_roles for select to authenticated
    using (
        user_id = (select auth.uid())
        or public.has_app_role('admin')
    );
create policy app_user_roles_admin_all
    on public.app_user_roles for all to authenticated
    using (public.has_app_role('admin'))
    with check (public.has_app_role('admin'));

create policy audit_workflow_history_owner_or_admin_read
    on public.audit_workflow_history for select to authenticated
    using (
        public.has_app_role('admin')
        or public.owns_audit(audit_id)
    );
