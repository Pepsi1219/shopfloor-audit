create view public.public_assessment_structure
with (security_barrier = true)
as
select
    criteria.assessment_version_id,
    versions.published_at,
    criteria.item_id,
    criteria.section_code,
    criteria.topic_no,
    criteria.sub_no,
    criteria.topic_points,
    criteria.sub_count,
    criteria.sub_points
from public.assessment_criteria as criteria
join public.assessment_versions as versions
  on versions.id = criteria.assessment_version_id
where versions.published_at is not null;

revoke all on public.public_assessment_structure from public, anon, authenticated;
grant select on public.public_assessment_structure to anon, authenticated;

revoke select on public.audits from public, anon;
grant select (
    id,
    source_id,
    assessment_version_id,
    assessment_date,
    source_timestamp,
    audit_type,
    line_snapshot,
    style,
    external_source,
    kpi_values
) on public.audits to anon;

revoke all on public.audit_auditors from public, anon;
