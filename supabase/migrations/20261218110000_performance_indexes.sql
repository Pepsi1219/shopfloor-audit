-- Supports startup's latest non-Draft audit date lookup without indexing Draft rows.
create index if not exists audits_latest_report_date_idx
    on public.audits (assessment_date desc)
    where workflow_status <> 'draft';
