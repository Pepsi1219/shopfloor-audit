drop trigger if exists data_version_audits_trigger on public.audits;
drop trigger if exists data_version_audit_scores_trigger on public.audit_scores;
drop trigger if exists data_version_audit_topic_notes_trigger on public.audit_topic_notes;
drop trigger if exists data_version_action_plans_trigger on public.action_plans;
drop trigger if exists data_version_audit_attachments_trigger on public.audit_attachments;
drop trigger if exists data_version_assessment_criteria_trigger on public.assessment_criteria;
drop trigger if exists data_version_assessment_versions_trigger on public.assessment_versions;
drop trigger if exists data_version_lines_trigger on public.lines;
drop trigger if exists data_version_auditors_trigger on public.auditors;

drop function if exists public.get_report_snapshot(date, date, boolean);
drop function if exists public.get_startup_bundle();
drop function if exists public.get_public_startup_bundle();
drop function if exists public.get_role_startup_bundle();
drop function if exists public.get_data_version();
drop function if exists public.bump_report_data_version_statement();
drop function if exists public.bump_report_data_version_for_attachment();
drop function if exists public.bump_report_data_version_from_audit();
drop function if exists public.bump_report_data_version_for_audit();
drop function if exists public.bump_report_data_version();

drop policy if exists data_version_read on public.data_version;
alter table public.data_version disable row level security;
drop table if exists public.data_version;
