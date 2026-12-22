drop policy assessment_criteria_read on public.assessment_criteria;
create policy assessment_criteria_auditor_admin_read
    on public.assessment_criteria for select to authenticated
    using (
        public.has_app_role('auditor')
        or public.has_app_role('admin')
    );

drop policy lines_read on public.lines;
create policy lines_auditor_admin_read
    on public.lines for select to authenticated
    using (
        public.has_app_role('auditor')
        or public.has_app_role('admin')
    );

drop policy auditors_read on public.auditors;
create policy auditors_auditor_admin_read
    on public.auditors for select to authenticated
    using (
        public.has_app_role('auditor')
        or public.has_app_role('admin')
    );
