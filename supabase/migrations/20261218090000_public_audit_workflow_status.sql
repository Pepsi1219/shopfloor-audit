-- The public report reader filters Draft audits using this column.
-- Row-level security still excludes Draft rows from the anon role.
grant select (workflow_status)
    on table public.audits
    to anon, authenticated;
