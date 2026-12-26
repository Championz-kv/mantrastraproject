-- A cooldown rejection must remain a rejection even if the phone retries later.
create table private.scan_receipts (
 id uuid primary key default gen_random_uuid(), client_event_id uuid unique not null,
 student_id uuid not null references public.students, event_id uuid not null references public.gate_events,
 outcome text not null check(outcome in ('recorded','cooldown')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table private.scan_receipts enable row level security;
revoke all on private.scan_receipts from public,anon,authenticated,service_role;

-- Printed mode has one signed value per IST calendar date. No cron job or client clock.
create function private.gate_token(g uuid, at_time timestamptz) returns text
language sql stable security definer set search_path='' as $$
 with payload as (
 select s.secret,g::text||'.'||case when a.qr_mode='printed'
   then to_char(at_time at time zone 'Asia/Kolkata','YYYYMMDD')
   else 'r'||floor(extract(epoch from at_time)/30)::text end as body
 from public.gate_secrets s join public.gates a on a.id=s.gate_id where s.gate_id=g)
 select body||'.'||encode(extensions.hmac(convert_to(body,'UTF8'),secret,'sha256'),'hex') from payload
$$;
revoke all on function private.gate_token(uuid,timestamptz) from public,anon,authenticated;
create function public.issue_gate_token(gate uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 a public.gates; t timestamptz:=clock_timestamp(); expiry timestamptz;
begin
 select x.* into a from public.gates x join public.hostels h on h.id=x.hostel_id
 where x.id=gate and x.is_active and h.is_active and private.manages(h.id);
 if not found then raise exception 'Gate unavailable' using errcode='42501'; end if;
 expiry:=case when a.qr_mode='printed'
  then ((t at time zone 'Asia/Kolkata')::date+1)::timestamp at time zone 'Asia/Kolkata'
  else to_timestamp((floor(extract(epoch from t)/30)+1)*30) end;
 return jsonb_build_object('token',private.gate_token(gate,t),'expires_at',expiry,'gate',a.name);
end $$;

create function public.record_scan(gate_token text,client_event_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 s public.students; a public.gates; e public.gate_events; r private.scan_receipts;
 t timestamptz; d text; cutoff time; local_time time; result text;
begin
 if $2 is null or not private.has_role('student') then raise exception 'Active student required' using errcode='42501'; end if;
 select * into s from public.students where profile_id=auth.uid() and status='active' for update;
 if not found then raise exception 'Active student required' using errcode='42501'; end if;
 select x.* into r from private.scan_receipts x where x.student_id=s.id and x.client_event_id=$2;
 if found then
   select * into strict e from public.gate_events where id=r.event_id;
   result:=r.outcome;
 else
   t:=clock_timestamp();
   select * into a from public.gates where id::text=split_part($1,'.',1) and hostel_id=s.hostel_id and is_active for share;
   if not found or $1 is distinct from private.gate_token(a.id,t) then
     raise exception 'Invalid or expired gate QR' using errcode='22023';
   end if;
   select curfew_time into cutoff from public.hostels where id=a.hostel_id and is_active for share;
   if not found then raise exception 'Hostel unavailable'; end if;
   select * into e from public.gate_events where student_id=s.id and server_time>t-interval '60 seconds'
     order by server_time desc limit 1;
   if found then
     result:='cooldown';
   else
     result:='recorded';
     d:=case when s.presence='out' then 'in' else 'out' end;
     local_time:=(t at time zone 'Asia/Kolkata')::time;
     update public.students set presence=d where id=s.id;
     insert into public.gate_events(student_id,gate_id,hostel_id,direction,server_time,client_event_id,method,recorded_by,is_late)
     values(s.id,a.id,a.hostel_id,d,t,$2,'qr',auth.uid(),
       d='in' and case when cutoff>time '05:00' then local_time>cutoff or local_time<time '05:00'
                        else local_time>cutoff and local_time<time '05:00' end)
     returning * into e;
   end if;
   insert into private.scan_receipts(student_id,client_event_id,event_id,outcome) values(s.id,$2,e.id,result);
 end if;
 return jsonb_build_object('outcome',result,'event_id',e.id,'direction',e.direction,'server_time',e.server_time,
 'gate',(select name from public.gates where id=e.gate_id),'is_late',e.is_late,
 'name',(select full_name from public.profiles where id=auth.uid()));
end $$;
revoke all on function public.issue_gate_token(uuid),public.record_scan(text,uuid) from public,anon,authenticated;
grant execute on function public.issue_gate_token(uuid),public.record_scan(text,uuid) to authenticated;

-- Only a constant version is exposed for the connection test. No anonymous table access.
create function public.portal_version() returns text language sql immutable security invoker set search_path='' as $$select '0.1.0'::text$$;
revoke all on function public.portal_version() from public;
grant execute on function public.portal_version() to anon,authenticated;
