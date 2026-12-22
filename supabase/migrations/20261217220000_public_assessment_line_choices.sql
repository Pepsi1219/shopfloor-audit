create view public.public_assessment_line_choices
with (security_barrier = true)
as
select
    line.bu,
    line.name,
    line.leader
from public.lines as line
where line.active = true;

revoke all on public.public_assessment_line_choices from public, anon, authenticated;
grant select on public.public_assessment_line_choices to anon, authenticated;
