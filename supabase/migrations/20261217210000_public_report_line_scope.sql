create view public.public_report_line_scope
with (security_barrier = true)
as
select
    audit.line_snapshot,
    bool_and(coalesce(line.active, false)) as is_kpi
from public.audits as audit
left join public.lines as line
  on line.id = audit.line_id
where audit.audit_type = 'Self'
  and audit.workflow_status <> 'draft'
group by audit.line_snapshot;

revoke all on public.public_report_line_scope from public, anon, authenticated;
grant select on public.public_report_line_scope to anon, authenticated;
