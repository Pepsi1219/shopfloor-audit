begin;

insert into public.assessment_versions (id, source_name)
values
    ('aaaaaa12-phase2-old-v1', 'Phase 2 staging'),
    ('aaaaaa12-phase2-new-v2', 'Phase 2 staging');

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
values
    ('aaaaaa12-phase2-old-v1', 'aaaaaa12-old-1', 'test', 1, 1, 'Old', 'Old', 'Old', 1, 1, 1),
    ('aaaaaa12-phase2-new-v2', 'aaaaaa12-new-1', 'test', 1, 1, 'New', 'New', 'New', 1, 1, 1),
    ('aaaaaa12-phase2-new-v2', 'aaaaaa12-new-2', 'test', 1, 2, 'New', 'New', 'New', 1, 1, 1);

update public.assessment_versions
set published_at = now() - interval '2 days'
where id = 'aaaaaa12-phase2-old-v1';

update public.assessment_versions
set published_at = now() - interval '1 day'
where id = 'aaaaaa12-phase2-new-v2';

insert into public.lines (id, bu, name, active)
values ('aaaaaa12-0000-4000-8000-000000000001', 'P2', 'P2 line', true);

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
values
    (
        'aaaaaa12-0000-4000-8000-000000000002',
        'phase2',
        'aaaaaa12-phase2-submitted',
        'phase2.sql',
        'aaaaaa12-phase2-old-v1',
        date '2026-12-10',
        'Self',
        'aaaaaa12-0000-4000-8000-000000000001',
        'P2 P2 line',
        'Phase 2 Auditor',
        'submitted'
    ),
    (
        'aaaaaa12-0000-4000-8000-000000000003',
        'phase2',
        'aaaaaa12-phase2-draft',
        'phase2.sql',
        'aaaaaa12-phase2-new-v2',
        date '2026-12-10',
        'Self',
        'aaaaaa12-0000-4000-8000-000000000001',
        'P2 P2 line',
        'Phase 2 Auditor',
        'draft'
    );

insert into public.audit_scores (
    audit_id,
    assessment_version_id,
    item_id,
    score
)
values (
    'aaaaaa12-0000-4000-8000-000000000002',
    'aaaaaa12-phase2-old-v1',
    'aaaaaa12-old-1',
    1
);

insert into public.audit_attachments (
    id,
    source_key,
    audit_id,
    topic_no,
    source_reference,
    bucket_name,
    object_path,
    mime_type,
    deletion_status
)
values (
    'aaaaaa12-0000-4000-8000-000000000005',
    'aaaaaa12-phase2-attachment',
    'aaaaaa12-0000-4000-8000-000000000002',
    1,
    'storage://audit-evidence/phase2',
    'audit-evidence',
    'aaaaaa12-0000-4000-8000-000000000002/aaaaaa12-0000-4000-8000-000000000005.webp',
    'image/webp',
    'active'
);

commit;

begin;
set local role anon;

do $$
declare
    public_bundle jsonb;
    snapshot jsonb;
begin
    public_bundle := public.get_public_startup_bundle();
    if public_bundle -> 'criteria' @> '[{"assessment_version_id":"aaaaaa12-phase2-new-v2"}]' is false
        or public_bundle -> 'criteria' @> '[{"assessment_version_id":"aaaaaa12-phase2-old-v1"}]' then
        raise exception 'Public startup criteria are not the latest published version';
    end if;

    snapshot := public.get_report_snapshot(
        date '2026-12-10',
        date '2026-12-10',
        false
    );
    if snapshot -> 'audits' @> '[{"source_id":"aaaaaa12-phase2-draft"}]' then
        raise exception 'Anonymous snapshot contains a Draft';
    end if;
    if not (snapshot -> 'audits' @> '[{"source_id":"aaaaaa12-phase2-submitted","scores":[1]}]') then
        raise exception 'Snapshot does not return scores in the compact per-audit vector';
    end if;
    if snapshot -> 'scores' <> '[]'::jsonb then
        raise exception 'Snapshot still includes expanded score rows';
    end if;
    if snapshot -> 'criteria' @> '[{"assessment_version_id":"aaaaaa12-phase2-new-v2"}]' then
        raise exception 'Snapshot includes criteria from a version not used by its audits';
    end if;

    perform public.get_report_snapshot(
        date '2026-09-01',
        date '2026-12-02',
        false
    );

    begin
        perform public.get_report_snapshot(
            date '2026-09-01',
            date '2026-12-03',
            false
        );
        raise exception 'A 93-day report range was accepted';
    exception
        when raise_exception then
            if sqlerrm <> 'Report snapshot range must be at most 92 days' then
                raise;
            end if;
    end;

    begin
        perform public.get_role_startup_bundle();
        raise exception 'Anon unexpectedly executed the role bundle';
    exception
        when insufficient_privilege then null;
    end;
end;
$$;

rollback;

begin;

do $$
declare
    version_before bigint;
    version_after bigint;
begin
    select version into version_before from public.data_version where id = 1;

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
        'aaaaaa12-0000-4000-8000-000000000004',
        'phase2',
        'aaaaaa12-phase2-version-test',
        'phase2.sql',
        'aaaaaa12-phase2-new-v2',
        date '2026-12-11',
        'Self',
        'aaaaaa12-0000-4000-8000-000000000001',
        'P2 P2 line',
        'Phase 2 Auditor',
        'submitted'
    );

    insert into public.audit_scores (
        audit_id,
        assessment_version_id,
        item_id,
        score
    )
    values
        (
            'aaaaaa12-0000-4000-8000-000000000004',
            'aaaaaa12-phase2-new-v2',
            'aaaaaa12-new-1',
            1
        ),
        (
            'aaaaaa12-0000-4000-8000-000000000004',
            'aaaaaa12-phase2-new-v2',
            'aaaaaa12-new-2',
            0
        );

    select version into version_after from public.data_version where id = 1;
    if version_after <> version_before + 1 then
        raise exception 'One transaction did not bump data_version exactly once';
    end if;
end;
$$;

rollback;

begin;

do $$
declare
    version_before bigint;
    version_after bigint;
begin
    select version into version_before from public.data_version where id = 1;

    update public.audit_attachments
    set deletion_status = 'deleted'
    where id = 'aaaaaa12-0000-4000-8000-000000000005';

    select version into version_after from public.data_version where id = 1;
    if version_after <> version_before + 1 then
        raise exception 'Attachment removal did not bump data_version';
    end if;
end;
$$;

rollback;

begin;
delete from public.audit_attachments
where id = 'aaaaaa12-0000-4000-8000-000000000005';
delete from public.audits
where id in (
    'aaaaaa12-0000-4000-8000-000000000002',
    'aaaaaa12-0000-4000-8000-000000000003'
);
delete from public.assessment_criteria
where assessment_version_id in (
    'aaaaaa12-phase2-old-v1',
    'aaaaaa12-phase2-new-v2'
);
delete from public.assessment_versions
where id in (
    'aaaaaa12-phase2-old-v1',
    'aaaaaa12-phase2-new-v2'
);
delete from public.lines
where id = 'aaaaaa12-0000-4000-8000-000000000001';
commit;
