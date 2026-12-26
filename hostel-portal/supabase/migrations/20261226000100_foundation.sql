create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create sequence private.stu maxvalue 99999;
create sequence private.wrd maxvalue 9999;
create sequence private.chw maxvalue 99;
create sequence private.grd maxvalue 9999;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete restrict,
 code text not null unique,
 role text not null check(role in ('student','warden','chief_warden','guard')),
 full_name text not null check(btrim(full_name)<>''),
 phone text not null unique check(btrim(phone)<>''),
 email text not null unique check(email=lower(trim(email)) and position('@' in email)>1),
 photo_path text, is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create function private.person_code() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' then
   if (old.id,old.code,old.role) is distinct from (new.id,new.code,new.role) then
     raise exception 'Identity is immutable';
   end if;
 else
   new.code := case new.role
   when 'student' then 'STU-'||to_char(now() at time zone 'Asia/Kolkata','YYYY')||'-'||lpad(nextval('private.stu')::text,5,'0')
   when 'warden' then 'WRD-'||lpad(nextval('private.wrd')::text,4,'0')
   when 'chief_warden' then 'CHW-'||lpad(nextval('private.chw')::text,2,'0')
   when 'guard' then 'GRD-'||lpad(nextval('private.grd')::text,4,'0') end;
 end if;
 return new;
end $$;
create trigger identity_code before insert or update on public.profiles for each row execute function private.person_code();

create table public.hostels (
 id uuid primary key default gen_random_uuid(), name text not null, code text unique not null,
 curfew_time time not null default '21:30', is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.rooms (
 id uuid primary key default gen_random_uuid(), hostel_id uuid not null references public.hostels,
 block text not null default '', floor int, room_number text not null, capacity int not null check(capacity>0),
 unique(hostel_id,block,room_number), unique(id,hostel_id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.students (
 id uuid primary key default gen_random_uuid(), profile_id uuid not null unique references public.profiles,
 hostel_id uuid not null references public.hostels, room_id uuid not null,
 foreign key(room_id,hostel_id) references public.rooms(id,hostel_id),
 roll_no text unique, course text, branch text, admission_year int, date_of_birth date,
 guardian_name text, guardian_phone text,
 status text not null default 'pending' check(status in ('active','pending','left')),
 presence text check(presence in ('in','out')),
 check(status <> 'active' or (date_of_birth is not null and presence is not null)),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.staff (
 id uuid primary key default gen_random_uuid(), profile_id uuid not null unique references public.profiles,
 employee_id text unique, designation text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.hostel_staff (
 id uuid primary key default gen_random_uuid(), staff_id uuid not null references public.staff,
 hostel_id uuid not null references public.hostels, post text not null check(post in ('warden','assistant','guard')),
 from_date date not null default (now() at time zone 'Asia/Kolkata')::date, to_date date check(to_date>=from_date),
 unique(staff_id,hostel_id,from_date),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.gates (
 id uuid primary key default gen_random_uuid(), hostel_id uuid not null references public.hostels,
 name text not null, qr_mode text not null default 'printed' check(qr_mode in ('printed','rotating')),
 is_active boolean not null default true, unique(hostel_id,name), unique(id,hostel_id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.gate_secrets (
 id uuid primary key default gen_random_uuid(), gate_id uuid not null unique references public.gates,
 secret bytea not null default extensions.gen_random_bytes(32),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create function private.provision_gate() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.gate_secrets(gate_id) values(new.id);
 return new;
end $$;
create trigger provision after insert on public.gates for each row execute function private.provision_gate();

create table public.gate_events (
 id uuid primary key default gen_random_uuid(), student_id uuid not null references public.students,
 gate_id uuid not null, hostel_id uuid not null references public.hostels,
 foreign key(gate_id,hostel_id) references public.gates(id,hostel_id),
 direction text not null check(direction in ('in','out')), server_time timestamptz not null default now(),
 device_time timestamptz, client_event_id uuid not null unique, method text not null check(method in ('qr','manual')),
 recorded_by uuid not null references public.profiles, reason text, corrects_event_id uuid references public.gate_events,
 is_late boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.audit_log (
 id uuid primary key default gen_random_uuid(), actor_id uuid references public.profiles,
 action text not null, table_name text not null, record_id uuid, old_value jsonb, new_value jsonb, ip_address inet,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index student_history on public.gate_events(student_id,server_time desc);
create index hostel_history on public.gate_events(hostel_id,server_time desc);
create index student_status on public.students(hostel_id,status);
create index student_name on public.profiles(lower(full_name) text_pattern_ops);
create index roll_search on public.students(lower(roll_no) text_pattern_ops);
create index room_search on public.rooms(lower(room_number) text_pattern_ops);

create function private.touch() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=clock_timestamp(); return new; end $$;
create function private.prevent_change() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'Historical rows cannot be removed or changed'; end $$;
create trigger keep_students before delete on public.students for each row execute function private.prevent_change();

do $$
declare t text;
begin
 foreach t in array array['profiles','students','staff','hostels','hostel_staff','rooms','gates','gate_secrets','gate_events','audit_log'] loop
   execute format('alter table public.%I enable row level security',t);
   execute format('revoke all on public.%I from public,anon,authenticated,service_role',t);
   if t in ('gate_events','audit_log') then
     execute format('create trigger immutable before update or delete on public.%I for each row execute function private.prevent_change()',t);
   else
     execute format('create trigger touch before update on public.%I for each row execute function private.touch()',t);
   end if;
 end loop;
end $$;
grant select on public.profiles,public.students,public.staff,public.hostels,public.hostel_staff,
 public.rooms,public.gates,public.gate_events,public.audit_log to authenticated,service_role;
grant insert,update on public.profiles,public.students,public.staff,public.hostels,public.hostel_staff,public.rooms,public.gates to service_role;
grant insert on public.audit_log to service_role;

create function private.has_role(r text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_active and p.role=r
 and (r='student' or auth.jwt()->>'aal'='aal2'))
$$;
create function private.manages(h uuid) returns boolean language sql stable security definer set search_path='' as $$
 select private.has_role('chief_warden') or (private.has_role('warden') and exists(
 select 1 from public.staff s join public.hostel_staff a on a.staff_id=s.id
 where s.profile_id=auth.uid() and a.hostel_id=h and a.post in ('warden','assistant')
 and (now() at time zone 'Asia/Kolkata')::date between a.from_date and coalesce(a.to_date,'infinity'::date)))
$$;
create function private.read_person(p uuid) returns boolean language sql stable security definer set search_path='' as $$
 select private.has_role('chief_warden') or exists(select 1 from public.profiles x where x.id=p and
 ((x.id=auth.uid() and private.has_role(x.role)) or (x.role='student' and exists(
 select 1 from public.students s where s.profile_id=x.id and private.manages(s.hostel_id)))))
$$;
revoke all on all functions in schema private from public,anon,authenticated;
grant execute on function private.has_role(text),private.manages(uuid),private.read_person(uuid) to authenticated;
create policy people on public.profiles for select to authenticated using(private.read_person(id));
create policy residents on public.students for select to authenticated using(
 (profile_id=auth.uid() and private.has_role('student')) or private.manages(hostel_id));
create policy team on public.staff for select to authenticated using(
 private.has_role('chief_warden') or (profile_id=auth.uid() and private.has_role('warden')));
create policy assignments on public.hostel_staff for select to authenticated using(private.manages(hostel_id));
create policy buildings on public.hostels for select to authenticated using(private.manages(id)
 or exists(select 1 from public.students s where s.profile_id=auth.uid() and s.hostel_id=hostels.id));
create policy bedrooms on public.rooms for select to authenticated using(private.manages(hostel_id)
 or exists(select 1 from public.students s where s.profile_id=auth.uid() and s.room_id=rooms.id));
create policy entrances on public.gates for select to authenticated using(private.manages(hostel_id)
 or exists(select 1 from public.students s where s.profile_id=auth.uid() and s.hostel_id=gates.hostel_id and s.status='active'));
create policy history on public.gate_events for select to authenticated using(private.manages(hostel_id)
 or exists(select 1 from public.students s where s.profile_id=auth.uid() and s.id=gate_events.student_id));
create policy oversight on public.audit_log for select to authenticated using(private.has_role('chief_warden'));
