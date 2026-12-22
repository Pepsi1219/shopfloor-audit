create table public.audit_change_history (
    id uuid primary key default gen_random_uuid(),
    audit_id uuid not null references public.audits (id) on delete restrict,
    actor_id uuid references auth.users (id) on delete set null,
    entity_type text not null check (
        entity_type in (
            'audit_scores',
            'audit_topic_notes',
            'audit_auditors',
            'action_plans',
            'audit_attachments'
        )
    ),
    entity_key text not null,
    operation text not null check (operation in ('insert', 'update', 'delete')),
    previous_values jsonb,
    new_values jsonb,
    recorded_at timestamptz not null default now()
);

create index audit_change_history_audit_recorded_idx
    on public.audit_change_history (audit_id, recorded_at desc);

create function public.record_audit_entity_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    old_row jsonb;
    new_row jsonb;
    row_data jsonb;
    target_audit_id uuid;
    target_entity_key text;
begin
    if (select auth.uid()) is null then
        if tg_op = 'DELETE' then
            return old;
        end if;
        return new;
    end if;

    if tg_op <> 'INSERT' then
        old_row := to_jsonb(old);
    end if;
    if tg_op <> 'DELETE' then
        new_row := to_jsonb(new);
    end if;

    row_data := coalesce(new_row, old_row);
    target_audit_id := (row_data ->> 'audit_id')::uuid;
    target_entity_key := coalesce(
        row_data ->> 'id',
        row_data ->> 'item_id',
        row_data ->> 'topic_no',
        row_data ->> 'auditor_id',
        row_data ->> 'source_key',
        'unknown'
    );

    insert into public.audit_change_history (
        audit_id,
        actor_id,
        entity_type,
        entity_key,
        operation,
        previous_values,
        new_values
    )
    values (
        target_audit_id,
        (select auth.uid()),
        tg_table_name,
        target_entity_key,
        lower(tg_op),
        old_row,
        new_row
    );

    if tg_op = 'DELETE' then
        return old;
    end if;
    return new;
end;
$$;

create function public.record_action_plan_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    actor_name text;
    previous_row jsonb;
    new_row jsonb;
begin
    if (select auth.uid()) is null then
        return new;
    end if;

    select auditor.name
    into actor_name
    from public.app_user_roles as user_role
    join public.auditors as auditor on auditor.id = user_role.auditor_id
    where user_role.user_id = (select auth.uid())
      and user_role.role = 'auditor'
      and user_role.is_active
    limit 1;

    if actor_name is null then
        select auth.users.email
        into actor_name
        from auth.users
        where auth.users.id = (select auth.uid());
    end if;

    if tg_op = 'UPDATE' then
        previous_row := to_jsonb(old);
    end if;
    new_row := to_jsonb(new);

    insert into public.action_plan_history (
        action_plan_id,
        actor_id,
        actor_name_snapshot,
        event_type,
        previous_values,
        new_values
    )
    values (
        new.id,
        (select auth.uid()),
        coalesce(actor_name, ''),
        lower(tg_op),
        previous_row,
        new_row
    );

    return new;
end;
$$;

create trigger audit_scores_record_change
after insert or update or delete on public.audit_scores
for each row execute function public.record_audit_entity_change();

create trigger audit_topic_notes_record_change
after insert or update or delete on public.audit_topic_notes
for each row execute function public.record_audit_entity_change();

create trigger audit_auditors_record_change
after insert or update or delete on public.audit_auditors
for each row execute function public.record_audit_entity_change();

create trigger action_plans_record_change
after insert or update on public.action_plans
for each row execute function public.record_audit_entity_change();

create trigger action_plans_history
after insert or update on public.action_plans
for each row execute function public.record_action_plan_change();

create trigger audit_attachments_record_change
after insert or update or delete on public.audit_attachments
for each row execute function public.record_audit_entity_change();

alter table public.audit_change_history enable row level security;

revoke all on table public.audit_change_history from anon, authenticated;
grant select on table public.audit_change_history to authenticated;

revoke delete on table public.action_plans from authenticated;

revoke all on function public.record_audit_entity_change() from public;
revoke all on function public.record_action_plan_change() from public;

create policy audit_change_history_owner_or_admin_read
    on public.audit_change_history for select to authenticated
    using (
        public.has_app_role('admin')
        or public.owns_audit(audit_id)
    );
