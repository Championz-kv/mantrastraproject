-- Run in a DEVELOPMENT project's SQL Editor as postgres after seeding.
-- No persistent accounts. PostgreSQL sequences can have gaps after rollback.
begin;
insert into auth.users(id,email)
select ('40000000-0000-4000-8000-00000000000'||i)::uuid,'fixture'||i||'@example.invalid' from generate_series(1,4) i;
insert into public.profiles(id,role,full_name,phone,email)
select id,case right(id::text,1) when '3' then 'warden' when '4' then 'chief_warden' else 'student' end,
 'Test '||email,'TEST-'||id,email from auth.users where id::text like '40000000-0000-4000-8000-00000000000_';
insert into public.students(profile_id,hostel_id,room_id,date_of_birth,status,presence)
select ('40000000-0000-4000-8000-00000000000'||i)::uuid,
 ('10000000-0000-4000-8000-00000000000'||i)::uuid,('20000000-0000-4000-8000-00000000000'||i)::uuid,
 '2000-01-01','active',case i when 1 then 'out' else 'in' end from generate_series(1,2) i;
insert into public.staff(profile_id) values('40000000-0000-4000-8000-000000000003');
insert into public.hostel_staff(staff_id,hostel_id,post)
select id,'10000000-0000-4000-8000-000000000001','warden' from public.staff where profile_id='40000000-0000-4000-8000-000000000003';
select set_config('test.old',private.gate_token('30000000-0000-4000-8000-000000000001',now()-interval '1 day'),true);
select set_config('test.other',private.gate_token('30000000-0000-4000-8000-000000000002',now()),true);
set local role anon;
do $$ begin
 if has_table_privilege('public.students','select') or has_function_privilege('public.record_scan(text,uuid)','execute')
 then raise exception 'anonymous privileges'; end if;
end $$;
set local role authenticated;
do $$
declare
 w uuid:='40000000-0000-4000-8000-000000000003'; a uuid:='40000000-0000-4000-8000-000000000001';
 b uuid:='40000000-0000-4000-8000-000000000002'; g uuid:='30000000-0000-4000-8000-000000000001';
 tok text; k uuid:=gen_random_uuid(); res jsonb; tmp text;
begin
 perform set_config('request.jwt.claims',jsonb_build_object('sub',w,'aal','aal1')::text,true);
 if exists(select from public.students) then raise exception 'warden MFA bypass'; end if;
 begin perform public.issue_gate_token(g); raise exception 'MFA missing'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',w,'aal','aal2')::text,true);
 if not exists(select from public.students where profile_id=a) or exists(select from public.students where profile_id=b)
 or exists(select from public.profiles where id=b) then raise exception 'warden hostel scope'; end if;
 begin update public.students set presence='out' where profile_id=b; raise exception 'warden edit'; exception when insufficient_privilege then null; end;
 begin perform public.issue_gate_token('30000000-0000-4000-8000-000000000002'); raise exception 'wrong hostel'; exception when insufficient_privilege then null; end;
 tok:=public.issue_gate_token(g)->>'token';
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'aal','aal1')::text,true);
 if (select count(*) from public.students)<>1 or (select count(*) from public.profiles)<>1
 or exists(select from public.students where profile_id=b) then raise exception 'student isolation'; end if;
 begin perform public.issue_gate_token(g); raise exception 'student issued QR'; exception when insufficient_privilege then null; end;
 begin update public.profiles set role='warden'; raise exception 'role edit'; exception when insufficient_privilege then null; end;
 if has_table_privilege('public.gate_secrets','select') then raise exception 'secret access'; end if;
 foreach tmp in array array[current_setting('test.old'),current_setting('test.other'),tok||'x'] loop
   begin perform public.record_scan(tmp,gen_random_uuid()); raise exception 'bad QR accepted'; exception when invalid_parameter_value then null; end;
 end loop;
 res:=public.record_scan(tok,k);
 if res->>'direction' is distinct from 'in' or (select presence from public.students) is distinct from 'in'
 or res is distinct from public.record_scan(tok,k) or public.record_scan(tok,gen_random_uuid())->>'outcome' is distinct from 'cooldown'
 or (select count(*) from public.gate_events)<>1 then raise exception 'scan or retry'; end if;
 begin update public.gate_events set reason='changed'; raise exception 'mutable events'; exception when insufficient_privilege then null; end;
 begin delete from public.gate_events; raise exception 'deletable events'; exception when insufficient_privilege then null; end;
 begin insert into public.gate_events default values; raise exception 'direct inserts'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'aal','aal1')::text,true);
 if exists(select from public.gate_events) or public.record_scan(current_setting('test.other'),gen_random_uuid())->>'direction' is distinct from 'out'
 then raise exception 'history isolation or exit'; end if;
 perform set_config('request.jwt.claims','{"sub":"40000000-0000-4000-8000-000000000004","aal":"aal2"}',true);
 if (select count(*) from public.students where profile_id in(a,b))<>2 then raise exception 'chief scope'; end if;
 begin update public.gate_events set reason='changed'; raise exception 'chief edit'; exception when insufficient_privilege then null; end;
end $$;
rollback;
select 'PASS • access, QR expiry, IN/OUT, retries, cooldown and history' as result;
