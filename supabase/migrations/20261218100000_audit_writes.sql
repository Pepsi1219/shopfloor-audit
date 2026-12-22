create or replace function public.begin_audit_submission(
    p_source_id uuid,
    p_assessment_version_id text,
    p_assessment_date date,
    p_line_id uuid,
    p_style text,
    p_manager_snapshot text,
    p_kpi_values jsonb,
    p_scores jsonb,
    p_notes jsonb,
    p_attachments jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := (select auth.uid());
    v_auditor_id uuid;
    v_auditor_bu text;
    v_line_bu text;
    v_line_name text;
    v_line_leader text;
    v_audit_id uuid;
    v_audit_status text;
    v_source_timestamp text;
    v_criterion_count integer;
    v_score_count integer;
    v_distinct_score_count integer;
    v_upload_rows jsonb;
begin
    if p_source_id is null then
        raise exception 'A valid submission identifier is required';
    end if;

    if v_user_id is null or not public.has_app_role('auditor') then
        raise exception 'An active Auditor session is required to submit an audit';
    end if;

    select auditor.id, auditor.bu
    into v_auditor_id, v_auditor_bu
    from public.app_user_roles as user_role
    join public.auditors as auditor on auditor.id = user_role.auditor_id
    where user_role.user_id = v_user_id
      and user_role.role = 'auditor'
      and user_role.is_active
      and auditor.active;

    if v_auditor_id is null then
        raise exception 'The signed-in Auditor is inactive or missing from the roster';
    end if;

    select line.bu, line.name, line.leader
    into v_line_bu, v_line_name, v_line_leader
    from public.lines as line
    where line.id = p_line_id
      and line.active;

    if v_line_name is null then
        raise exception 'The selected Line is inactive or missing';
    end if;
    if upper(btrim(v_line_bu)) <> (
        case upper(btrim(v_auditor_bu))
            when 'G1' then 'NYG1'
            when 'G2' then 'NYG2'
            when 'G3' then 'NYG3'
            when 'G4' then 'NYG4'
            else upper(btrim(v_auditor_bu))
        end
    ) then
        raise exception 'The signed-in Auditor is not assigned to the selected Line BU';
    end if;

    if not exists (
        select 1
        from public.assessment_versions as version
        where version.id = p_assessment_version_id
          and version.published_at is not null
    ) then
        raise exception 'The selected assessment version is not published';
    end if;

    if jsonb_typeof(p_kpi_values) is distinct from 'object'
        or jsonb_typeof(p_scores) is distinct from 'array'
        or jsonb_typeof(p_notes) is distinct from 'object'
        or jsonb_typeof(p_attachments) is distinct from 'array' then
        raise exception 'Audit values, scores, notes, or attachments have an invalid format';
    end if;

    select count(*)
    into v_criterion_count
    from public.assessment_criteria as criterion
    where criterion.assessment_version_id = p_assessment_version_id;

    select count(*), count(distinct score_row.item_id)
    into v_score_count, v_distinct_score_count
    from jsonb_to_recordset(p_scores) as score_row(item_id text, score smallint);

    if v_criterion_count = 0
        or v_score_count <> v_criterion_count
        or v_distinct_score_count <> v_criterion_count then
        raise exception 'Every assessment criterion must have exactly one score';
    end if;

    if exists (
        select 1
        from jsonb_array_elements(p_scores) as score_value(value)
        where jsonb_typeof(score_value.value -> 'item_id') is distinct from 'string'
           or not (score_value.value ? 'score')
           or jsonb_typeof(score_value.value -> 'score') not in ('null', 'number')
           or (score_value.value ->> 'score') not in ('0', '1')
              and jsonb_typeof(score_value.value -> 'score') <> 'null'
    ) then
        raise exception 'Scores must be 0, 1, or null';
    end if;

    if exists (
        select 1
        from jsonb_to_recordset(p_scores) as score_row(item_id text, score smallint)
        left join public.assessment_criteria as criterion
          on criterion.assessment_version_id = p_assessment_version_id
         and criterion.item_id = score_row.item_id
        where criterion.item_id is null
    ) then
        raise exception 'A score references a criterion outside the selected assessment version';
    end if;

    if exists (
        select 1
        from public.assessment_criteria as criterion
        where criterion.assessment_version_id = p_assessment_version_id
          and not exists (
              select 1
              from jsonb_to_recordset(p_scores) as score_row(item_id text, score smallint)
              where score_row.item_id = criterion.item_id
          )
    ) then
        raise exception 'A score is missing for the selected assessment version';
    end if;

    if exists (
        select 1
        from jsonb_each(p_notes) as note_row(topic_no, note)
        where note_row.topic_no !~ '^[1-9][0-9]*$'
           or jsonb_typeof(note_row.note) <> 'string'
           or not exists (
               select 1
               from public.assessment_criteria as criterion
               where criterion.assessment_version_id = p_assessment_version_id
                 and criterion.topic_no = case
                     when note_row.topic_no ~ '^[1-9][0-9]*$' then note_row.topic_no::integer
                     else null
                 end
           )
    ) then
        raise exception 'A topic note references an invalid assessment topic';
    end if;

    if jsonb_array_length(p_attachments) > 365 then
        raise exception 'An audit cannot contain more than 365 evidence photos';
    end if;

    if exists (
        select 1
        from jsonb_to_recordset(p_attachments) as photo(
            topic_no integer,
            position integer,
            mime_type text,
            file_size_bytes bigint,
            width integer,
            height integer
        )
        where photo.topic_no is null
           or photo.position is null
           or photo.position < 1
           or photo.mime_type is distinct from 'image/webp'
           or photo.file_size_bytes is null
           or photo.file_size_bytes < 1
           or photo.file_size_bytes > 5242880
           or photo.width is null
           or photo.width < 1
           or photo.height is null
           or photo.height < 1
           or not exists (
               select 1
               from public.assessment_criteria as criterion
               where criterion.assessment_version_id = p_assessment_version_id
                 and criterion.topic_no = photo.topic_no
           )
    ) then
        raise exception 'Evidence photos must be valid WebP files attached to an assessment topic';
    end if;

    if exists (
        select 1
        from jsonb_to_recordset(p_attachments) as photo(topic_no integer, position integer)
        group by photo.topic_no, photo.position
        having count(*) > 1
    ) or exists (
        select 1
        from jsonb_to_recordset(p_attachments) as photo(topic_no integer, position integer)
        group by photo.topic_no
        having count(*) > 5
    ) then
        raise exception 'Each assessment topic supports at most five uniquely ordered photos';
    end if;

    select audit.id, audit.workflow_status, audit.source_timestamp
    into v_audit_id, v_audit_status, v_source_timestamp
    from public.audits as audit
    where audit.source_system = 'nise-web'
      and audit.source_id = p_source_id::text
    for update;

    if found then
        if not public.owns_audit(v_audit_id) then
            raise exception 'This audit submission identifier belongs to another user';
        end if;
        if v_audit_status = 'submitted' then
            return jsonb_build_object(
                'audit_id', v_audit_id,
                'submitted', true,
                'source_timestamp', v_source_timestamp,
                'attachments', '[]'::jsonb
            );
        end if;
        if v_audit_status <> 'draft' then
            raise exception 'Only an existing Draft can be resumed from this browser';
        end if;

        v_source_timestamp := coalesce(
            v_source_timestamp,
            (pg_catalog.clock_timestamp() at time zone 'UTC')::text
        );
        update public.audits
        set assessment_version_id = p_assessment_version_id,
            assessment_date = p_assessment_date,
            line_id = p_line_id,
            line_snapshot = v_line_bu || ' ' || v_line_name,
            leader_snapshot = v_line_leader,
            manager_snapshot = coalesce(p_manager_snapshot, ''),
            style = coalesce(p_style, ''),
            external_source = '',
            kpi_values = p_kpi_values,
            source_timestamp = v_source_timestamp
        where id = v_audit_id;
    else
        insert into public.audits as inserted_audit (
            source_system,
            source_id,
            source_file,
            assessment_version_id,
            assessment_date,
            source_timestamp,
            audit_type,
            line_id,
            line_snapshot,
            auditor_snapshot,
            leader_snapshot,
            manager_snapshot,
            style,
            external_source,
            kpi_values,
            created_by,
            workflow_status
        )
        values (
            'nise-web',
            p_source_id::text,
            'web',
            p_assessment_version_id,
            p_assessment_date,
            (pg_catalog.clock_timestamp() at time zone 'UTC')::text,
            'Self',
            p_line_id,
            v_line_bu || ' ' || v_line_name,
            '',
            v_line_leader,
            coalesce(p_manager_snapshot, ''),
            coalesce(p_style, ''),
            '',
            p_kpi_values,
            v_user_id,
            'draft'
        )
        returning inserted_audit.id, inserted_audit.source_timestamp
        into v_audit_id, v_source_timestamp;
    end if;

    insert into public.audit_auditors (
        audit_id,
        auditor_id,
        auditor_name_snapshot,
        is_primary
    )
    values (v_audit_id, v_auditor_id, '', true)
    on conflict (audit_id, auditor_id) do update
    set is_primary = true;

    delete from public.audit_scores where audit_scores.audit_id = v_audit_id;
    insert into public.audit_scores (audit_id, assessment_version_id, item_id, score)
    select v_audit_id, p_assessment_version_id, score_row.item_id, score_row.score
    from jsonb_to_recordset(p_scores) as score_row(item_id text, score smallint);

    delete from public.audit_topic_notes where audit_topic_notes.audit_id = v_audit_id;
    insert into public.audit_topic_notes (audit_id, topic_no, note)
    select v_audit_id, note_row.topic_no::integer, note_row.note #>> '{}'
    from jsonb_each(p_notes) as note_row(topic_no, note)
    where btrim(note_row.note #>> '{}') <> '';

    update public.audit_attachments as attachment
    set deletion_status = 'failed'
    where attachment.audit_id = v_audit_id
      and attachment.deletion_status = 'pending'
      and attachment.source_key like 'nise-web:' || p_source_id::text || ':%'
      and not exists (
          select 1
          from jsonb_to_recordset(p_attachments) as photo(topic_no integer, position integer)
          where attachment.source_key = 'nise-web:' || p_source_id::text || ':' ||
              photo.topic_no::text || ':' || photo.position::text
      );

    with incoming as (
        select
            photo.topic_no,
            photo.position,
            photo.mime_type,
            photo.file_size_bytes,
            photo.width,
            photo.height,
            'nise-web:' || p_source_id::text || ':' ||
                photo.topic_no::text || ':' || photo.position::text as source_key,
            pg_catalog.gen_random_uuid() as new_id
        from jsonb_to_recordset(p_attachments) as photo(
            topic_no integer,
            position integer,
            mime_type text,
            file_size_bytes bigint,
            width integer,
            height integer
        )
    ),
    upserted as (
        insert into public.audit_attachments (
            id,
            source_key,
            audit_id,
            topic_no,
            source_reference,
            bucket_name,
            object_path,
            mime_type,
            file_size_bytes,
            width,
            height,
            deletion_status
        )
        select
            incoming.new_id,
            incoming.source_key,
            v_audit_id,
            incoming.topic_no,
            'storage://audit-evidence/' || v_audit_id::text || '/' || incoming.new_id::text || '.webp',
            'audit-evidence',
            v_audit_id::text || '/' || incoming.new_id::text || '.webp',
            'image/webp',
            incoming.file_size_bytes,
            incoming.width,
            incoming.height,
            'pending'
        from incoming
        on conflict (source_key) do update
        set topic_no = excluded.topic_no,
            mime_type = excluded.mime_type,
            file_size_bytes = excluded.file_size_bytes,
            width = excluded.width,
            height = excluded.height,
            deletion_status = 'pending',
            uploaded_at = null,
            deleted_at = null
        returning source_key, id, topic_no, object_path
    )
    select coalesce(
        jsonb_agg(
            jsonb_build_object(
                'source_key', upserted.source_key,
                'id', upserted.id,
                'topic_no', upserted.topic_no,
                'object_path', upserted.object_path
            )
            order by upserted.topic_no, upserted.source_key
        ),
        '[]'::jsonb
    )
    into v_upload_rows
    from upserted;

    return jsonb_build_object(
        'audit_id', v_audit_id,
        'submitted', false,
        'source_timestamp', v_source_timestamp,
        'attachments', v_upload_rows
    );
end;
$$;

create or replace function public.complete_audit_submission(p_source_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := (select auth.uid());
    v_audit_id uuid;
    v_audit_status text;
    v_submitted_at timestamptz;
    v_source_timestamp text;
begin
    if v_user_id is null or not public.has_app_role('auditor') then
        raise exception 'An active Auditor session is required to submit an audit';
    end if;
    if p_source_id is null then
        raise exception 'A valid submission identifier is required';
    end if;

    select audit.id, audit.workflow_status, audit.submitted_at, audit.source_timestamp
    into v_audit_id, v_audit_status, v_submitted_at, v_source_timestamp
    from public.audits as audit
    where audit.source_system = 'nise-web'
      and audit.source_id = p_source_id::text
      and audit.created_by = v_user_id
    for update;

    if not found then
        raise exception 'The Draft for this submission was not found';
    end if;

    if v_audit_status = 'submitted' then
        return jsonb_build_object(
            'audit_id', v_audit_id,
            'submitted_at', v_submitted_at,
            'source_timestamp', v_source_timestamp
        );
    end if;
    if v_audit_status <> 'draft' then
        raise exception 'Only a Draft can be submitted';
    end if;

    if exists (
        select 1
        from public.audit_attachments as attachment
        where attachment.audit_id = v_audit_id
          and attachment.source_key like 'nise-web:' || p_source_id::text || ':%'
          and attachment.deletion_status = 'pending'
          and not exists (
              select 1
              from storage.objects as stored_object
              where stored_object.bucket_id = attachment.bucket_name
                and stored_object.name = attachment.object_path
          )
    ) then
        raise exception 'One or more evidence photos have not finished uploading';
    end if;

    update public.audit_attachments as attachment
    set deletion_status = 'active',
        uploaded_at = pg_catalog.clock_timestamp()
    where attachment.audit_id = v_audit_id
      and attachment.source_key like 'nise-web:' || p_source_id::text || ':%'
      and attachment.deletion_status = 'pending';

    update public.audits
    set workflow_status = 'submitted',
        source_timestamp = pg_catalog.clock_timestamp()::text
    where id = v_audit_id
    returning submitted_at, source_timestamp
    into v_submitted_at, v_source_timestamp;

    return jsonb_build_object(
        'audit_id', v_audit_id,
        'submitted_at', v_submitted_at,
        'source_timestamp', v_source_timestamp
    );
end;
$$;

revoke all on function public.begin_audit_submission(
    uuid, text, date, uuid, text, text, jsonb, jsonb, jsonb, jsonb
) from public, anon, authenticated;
grant execute on function public.begin_audit_submission(
    uuid, text, date, uuid, text, text, jsonb, jsonb, jsonb, jsonb
) to authenticated;

revoke all on function public.complete_audit_submission(uuid) from public, anon, authenticated;
grant execute on function public.complete_audit_submission(uuid) to authenticated;

grant select (workflow_status) on public.audits to anon, authenticated;

drop policy if exists audit_evidence_upload on storage.objects;
create policy audit_evidence_upload
    on storage.objects for insert to authenticated
    with check (
        bucket_id = 'audit-evidence'
        and exists (
            select 1
            from public.audit_attachments as attachment
            where attachment.bucket_name = storage.objects.bucket_id
              and attachment.object_path = storage.objects.name
              and attachment.deletion_status = 'pending'
              and public.can_edit_audit(attachment.audit_id)
        )
    );

create policy audit_evidence_pending_owner_read
    on storage.objects for select to authenticated
    using (
        bucket_id = 'audit-evidence'
        and exists (
            select 1
            from public.audit_attachments as attachment
            where attachment.bucket_name = storage.objects.bucket_id
              and attachment.object_path = storage.objects.name
              and attachment.deletion_status = 'pending'
              and public.can_edit_audit(attachment.audit_id)
        )
    );

create policy audit_evidence_pending_owner_update
    on storage.objects for update to authenticated
    using (
        bucket_id = 'audit-evidence'
        and exists (
            select 1
            from public.audit_attachments as attachment
            where attachment.bucket_name = storage.objects.bucket_id
              and attachment.object_path = storage.objects.name
              and attachment.deletion_status = 'pending'
              and public.can_edit_audit(attachment.audit_id)
        )
    )
    with check (
        bucket_id = 'audit-evidence'
        and exists (
            select 1
            from public.audit_attachments as attachment
            where attachment.bucket_name = storage.objects.bucket_id
              and attachment.object_path = storage.objects.name
              and attachment.deletion_status = 'pending'
              and public.can_edit_audit(attachment.audit_id)
        )
    );
