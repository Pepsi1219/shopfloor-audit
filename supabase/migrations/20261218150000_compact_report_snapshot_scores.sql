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
        score_vectors as (
            select
                audit.database_id as audit_id,
                pg_catalog.jsonb_agg(
                    score.score
                    order by criterion.topic_no, criterion.sub_no
                ) filter (where criterion.item_id is not null) as score_values
            from report_audits as audit
            left join criteria as criterion
              on criterion.assessment_version_id = audit.assessment_version_id
            left join public.audit_scores as score
              on score.audit_id = audit.database_id
             and score.assessment_version_id = audit.assessment_version_id
             and score.item_id = criterion.item_id
            group by audit.database_id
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
        select pg_catalog.jsonb_build_object(
            'version', (
                select version
                from public.data_version
                where id = 1
            ),
            'from', p_from,
            'to', p_to,
            'summary', p_summary,
            'audits', coalesce((
                select pg_catalog.jsonb_agg(
                    pg_catalog.to_jsonb(audit) || pg_catalog.jsonb_build_object(
                        'scores',
                        coalesce(score_vector.score_values, '[]'::jsonb)
                    )
                    order by audit.assessment_date, audit.database_id
                )
                from report_audits as audit
                left join score_vectors as score_vector
                  on score_vector.audit_id = audit.database_id
            ), '[]'::jsonb),
            'criteria', coalesce((
                select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(criterion) order by
                    criterion.assessment_version_id,
                    criterion.topic_no,
                    criterion.sub_no)
                from criteria as criterion
            ), '[]'::jsonb),
            'scores', '[]'::jsonb,
            'notes', coalesce((
                select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(note) order by
                    note.audit_id,
                    note.topic_no)
                from notes as note
            ), '[]'::jsonb),
            'actions', case
                when p_summary then '[]'::jsonb
                else coalesce((
                    select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(action) order by
                        action.audit_id,
                        action.topic_no,
                        action.id)
                    from actions as action
                ), '[]'::jsonb)
            end,
            'attachments', case
                when p_summary then '[]'::jsonb
                else coalesce((
                    select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(attachment) order by
                        attachment.audit_id,
                        attachment.topic_no,
                        attachment.object_path)
                    from attachments as attachment
                ), '[]'::jsonb)
            end
        ));
    end;
$$;

revoke all on function public.get_report_snapshot(date, date, boolean) from public, anon, authenticated;
grant execute on function public.get_report_snapshot(date, date, boolean) to anon, authenticated;
