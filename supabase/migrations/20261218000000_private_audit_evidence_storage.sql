insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'audit-evidence',
    'audit-evidence',
    false,
    5242880,
    array['image/webp']
);

create function public.is_public_report_audit(p_audit_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.audits as audit
        where audit.id = p_audit_id
          and audit.audit_type = 'Self'
          and audit.workflow_status <> 'draft'
    );
$$;

revoke all on function public.is_public_report_audit(uuid) from public;
grant execute on function public.is_public_report_audit(uuid) to anon, authenticated;

create policy audit_evidence_public_report_read
    on storage.objects for select to anon
    using (
        bucket_id = 'audit-evidence'
        and exists (
            select 1
            from public.audit_attachments as attachment
            where attachment.bucket_name = storage.objects.bucket_id
              and attachment.object_path = storage.objects.name
              and attachment.deletion_status = 'active'
              and public.is_public_report_audit(attachment.audit_id)
        )
    );

create policy audit_evidence_authenticated_read
    on storage.objects for select to authenticated
    using (
        bucket_id = 'audit-evidence'
        and exists (
            select 1
            from public.audit_attachments as attachment
            where attachment.bucket_name = storage.objects.bucket_id
              and attachment.object_path = storage.objects.name
              and attachment.deletion_status = 'active'
              and public.can_view_audit(attachment.audit_id)
        )
    );

create policy audit_evidence_upload
    on storage.objects for insert to authenticated
    with check (
        bucket_id = 'audit-evidence'
        and exists (
            select 1
            from public.audit_attachments as attachment
            where attachment.bucket_name = storage.objects.bucket_id
              and attachment.object_path = storage.objects.name
              and attachment.deletion_status = 'active'
              and public.can_edit_audit(attachment.audit_id)
        )
    );
