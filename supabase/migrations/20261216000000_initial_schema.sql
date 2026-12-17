create table public.assessment_versions (
    id text primary key,
    source_name text not null,
    source_sha256 text,
    published_at timestamptz,
    created_at timestamptz not null default now()
);

create table public.assessment_criteria (
    assessment_version_id text not null references public.assessment_versions (id),
    item_id text not null,
    section_code text not null,
    topic_no integer not null check (topic_no > 0),
    sub_no integer not null check (sub_no > 0),
    topic_title text not null,
    topic_subtitle text not null,
    criterion text not null,
    topic_points numeric(10, 4) not null check (topic_points >= 0),
    sub_count integer not null check (sub_count > 0),
    sub_points numeric(10, 4) not null check (sub_points >= 0),
    primary key (assessment_version_id, item_id),
    unique (assessment_version_id, topic_no, sub_no)
);

create table public.lines (
    id uuid primary key default gen_random_uuid(),
    bu text not null,
    name text not null,
    leader text not null default '',
    h1 numeric(10, 4),
    active boolean not null default true,
    unique (bu, name)
);

create table public.auditors (
    id uuid primary key default gen_random_uuid(),
    bu text not null,
    name text not null,
    position text not null,
    active boolean not null default true,
    unique (bu, name)
);

create table public.audits (
    id uuid primary key default gen_random_uuid(),
    source_system text not null,
    source_id text not null,
    source_file text not null,
    assessment_version_id text not null references public.assessment_versions (id),
    assessment_date date not null,
    source_timestamp text,
    audit_type text not null,
    line_id uuid references public.lines (id),
    line_snapshot text not null,
    auditor_snapshot text not null,
    leader_snapshot text not null default '',
    manager_snapshot text not null default '',
    style text not null default '',
    external_source text not null default '',
    kpi_values jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),
    unique (source_system, source_id),
    unique (id, assessment_version_id)
);

create function public.prevent_published_assessment_mutation()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
    if tg_table_name = 'assessment_versions' then
        if tg_op = 'UPDATE' and old.published_at is not null then
            raise exception 'Published assessment versions are immutable';
        end if;
        if tg_op = 'DELETE' and old.published_at is not null then
            raise exception 'Published assessment versions are immutable';
        end if;
        if tg_op = 'DELETE' then
            return old;
        end if;
        return new;
    end if;

    if tg_op <> 'INSERT' and exists (
        select 1
        from public.assessment_versions
        where id = old.assessment_version_id
          and published_at is not null
    ) then
        raise exception 'Criteria in a published assessment version are immutable';
    end if;

    if tg_op <> 'DELETE' and exists (
        select 1
        from public.assessment_versions
        where id = new.assessment_version_id
          and published_at is not null
    ) then
        raise exception 'Criteria in a published assessment version are immutable';
    end if;

    if tg_op = 'DELETE' then
        return old;
    end if;
    return new;
end;
$$;

create trigger assessment_versions_immutable
before update or delete on public.assessment_versions
for each row execute function public.prevent_published_assessment_mutation();

create trigger assessment_criteria_immutable
before insert or update or delete on public.assessment_criteria
for each row execute function public.prevent_published_assessment_mutation();

create function public.require_published_assessment_version()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
    if not exists (
        select 1
        from public.assessment_versions
        where id = new.assessment_version_id
          and published_at is not null
    ) then
        raise exception 'Audits must reference a published assessment version';
    end if;
    return new;
end;
$$;

create trigger audits_require_published_assessment
before insert or update of assessment_version_id on public.audits
for each row execute function public.require_published_assessment_version();

create index audits_assessment_date_idx
    on public.audits (assessment_date);

create index audits_line_date_source_ts_idx
    on public.audits (line_id, assessment_date, source_timestamp desc);

create table public.audit_auditors (
    audit_id uuid not null references public.audits (id) on delete cascade,
    auditor_id uuid not null references public.auditors (id),
    auditor_name_snapshot text not null,
    is_primary boolean not null default false,
    primary key (audit_id, auditor_id)
);

create table public.audit_scores (
    audit_id uuid not null,
    assessment_version_id text not null,
    item_id text not null,
    score smallint check (score is null or score in (0, 1)),
    primary key (audit_id, item_id),
    foreign key (audit_id, assessment_version_id)
        references public.audits (id, assessment_version_id) on delete cascade,
    foreign key (assessment_version_id, item_id)
        references public.assessment_criteria (assessment_version_id, item_id)
);

create table public.audit_topic_notes (
    audit_id uuid not null references public.audits (id) on delete cascade,
    topic_no integer not null check (topic_no > 0),
    note text not null,
    primary key (audit_id, topic_no)
);

create table public.action_plans (
    id uuid primary key default gen_random_uuid(),
    source_key text unique,
    audit_id uuid not null references public.audits (id) on delete cascade,
    topic_no integer not null check (topic_no > 0),
    owner text not null default '',
    note text not null default '',
    due_date date,
    by_snapshot text not null default '',
    action_text text not null default '',
    after_references jsonb not null default '[]'::jsonb
        check (jsonb_typeof(after_references) = 'array'),
    source_updated_at text,
    status text not null default '',
    created_at timestamptz not null default now()
);

create index action_plans_audit_topic_idx
    on public.action_plans (audit_id, topic_no);

create table public.action_plan_history (
    id uuid primary key default gen_random_uuid(),
    action_plan_id uuid not null references public.action_plans (id) on delete cascade,
    actor_id uuid,
    actor_name_snapshot text not null default '',
    event_type text not null,
    previous_values jsonb,
    new_values jsonb,
    recorded_at timestamptz not null default now()
);

create table public.audit_attachments (
    id uuid primary key default gen_random_uuid(),
    source_key text not null unique,
    audit_id uuid not null references public.audits (id) on delete cascade,
    topic_no integer check (topic_no is null or topic_no > 0),
    action_plan_id uuid references public.action_plans (id) on delete set null,
    source_reference text not null,
    bucket_name text,
    object_path text,
    mime_type text,
    file_size_bytes bigint check (file_size_bytes is null or file_size_bytes >= 0),
    width integer check (width is null or width > 0),
    height integer check (height is null or height > 0),
    uploaded_at timestamptz,
    deleted_at timestamptz,
    deletion_status text not null default 'pending'
        check (deletion_status in ('active', 'pending', 'deleted', 'failed')),
    legal_hold boolean not null default false,
    created_at timestamptz not null default now()
);

create index audit_attachments_audit_topic_idx
    on public.audit_attachments (audit_id, topic_no);

create table public.audit_id_aliases (
    source_system text not null,
    source_id text not null,
    audit_id uuid not null references public.audits (id) on delete cascade,
    source_file text not null,
    primary key (source_system, source_id)
);

create table public.migration_import_state (
    singleton boolean primary key default true check (singleton),
    snapshot_sha256 text not null,
    source_file_sha256 jsonb not null,
    imported_at timestamptz not null default now()
);

alter table public.assessment_versions enable row level security;
alter table public.assessment_criteria enable row level security;
alter table public.lines enable row level security;
alter table public.auditors enable row level security;
alter table public.audits enable row level security;
alter table public.audit_auditors enable row level security;
alter table public.audit_scores enable row level security;
alter table public.audit_topic_notes enable row level security;
alter table public.action_plans enable row level security;
alter table public.action_plan_history enable row level security;
alter table public.audit_attachments enable row level security;
alter table public.audit_id_aliases enable row level security;
alter table public.migration_import_state enable row level security;
