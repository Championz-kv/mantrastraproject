-- Development fixtures ONLY. No accounts, credentials or real personal data.
insert into public.hostels(id,name,code) values
 ('10000000-0000-4000-8000-000000000001','Cedar House','CED'),
 ('10000000-0000-4000-8000-000000000002','Maple House','MAP') on conflict(id) do nothing;
insert into public.rooms(id,hostel_id,room_number,capacity)
 select replace(id::text,'10000000-','20000000-')::uuid,id,'101',3 from public.hostels
 where id in ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002') on conflict(id) do nothing;
insert into public.gates(id,hostel_id,name)
 select replace(id::text,'10000000-','30000000-')::uuid,id,'Main Gate' from public.hostels
 where id in ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002') on conflict(id) do nothing;
