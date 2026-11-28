-- Brthr beta database. Run once on a fresh Supabase project.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  neighborhood text not null,
  kids text[] not null default '{}',
  interests text[] not null default '{}',
  looking_for text[] not null default '{}',
  bio text not null default '',
  created_at timestamptz not null default now()
);

create table public.meetups (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles on delete cascade,
  title text not null,
  description text not null default '',
  place text not null,
  neighborhood text not null,
  starts_at timestamptz not null,
  kid_friendly boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.meetup_attendees (
  meetup_id uuid references public.meetups on delete cascade,
  dad_id uuid references public.profiles on delete cascade,
  primary key (meetup_id, dad_id)
);

create table public.chats (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('direct', 'meetup')),
  meetup_id uuid unique references public.meetups on delete cascade,
  created_at timestamptz not null default now()
);

create table public.chat_members (
  chat_id uuid references public.chats on delete cascade,
  dad_id uuid references public.profiles on delete cascade,
  primary key (chat_id, dad_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats on delete cascade,
  from_id uuid not null references public.profiles on delete cascade,
  text text not null check (length(text) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on public.messages (chat_id, created_at);

create table public.blocks (
  blocker_id uuid references public.profiles on delete cascade,
  blocked_id uuid references public.profiles on delete cascade,
  primary key (blocker_id, blocked_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles on delete set null,
  reported_id uuid references public.profiles on delete set null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- Helper: is the current user in this chat?
create function public.is_chat_member(c uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from chat_members where chat_id = c and dad_id = auth.uid());
$$;

-- When a meetup is created: host attends, and a group chat is made.
create function public.on_meetup_created() returns trigger
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  insert into meetup_attendees values (new.id, new.host_id);
  insert into chats (kind, meetup_id) values ('meetup', new.id) returning id into cid;
  insert into chat_members values (cid, new.host_id);
  return new;
end $$;
create trigger meetup_created after insert on public.meetups
  for each row execute function public.on_meetup_created();

-- Joining or leaving a meetup adds or removes you from its group chat.
create function public.on_attendee_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into chat_members select id, new.dad_id from chats where meetup_id = new.meetup_id on conflict do nothing;
    return new;
  else
    delete from chat_members where dad_id = old.dad_id and chat_id in (select id from chats where meetup_id = old.meetup_id);
    return old;
  end if;
end $$;
create trigger attendee_change after insert or delete on public.meetup_attendees
  for each row execute function public.on_attendee_change();

-- Start (or reuse) a one-on-one chat with another dad.
create function public.open_direct_chat(other uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select c.id into cid from chats c
    join chat_members a on a.chat_id = c.id and a.dad_id = auth.uid()
    join chat_members b on b.chat_id = c.id and b.dad_id = other
    where c.kind = 'direct' limit 1;
  if cid is null then
    insert into chats (kind) values ('direct') returning id into cid;
    insert into chat_members values (cid, auth.uid()), (cid, other);
  end if;
  return cid;
end $$;

-- Apple requires in-app account deletion.
create function public.delete_my_account() returns void
language sql security definer set search_path = public, auth as $$
  delete from auth.users where id = auth.uid();
$$;

-- Row level security: signed-in dads can read the community, and only change their own things.
alter table public.profiles enable row level security;
alter table public.meetups enable row level security;
alter table public.meetup_attendees enable row level security;
alter table public.chats enable row level security;
alter table public.chat_members enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

create policy "read profiles" on public.profiles for select to authenticated using (true);
create policy "write own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid());

create policy "read meetups" on public.meetups for select to authenticated using (true);
create policy "host meetups" on public.meetups for insert to authenticated with check (host_id = auth.uid());
create policy "edit own meetups" on public.meetups for update to authenticated using (host_id = auth.uid());
create policy "delete own meetups" on public.meetups for delete to authenticated using (host_id = auth.uid());

create policy "read attendees" on public.meetup_attendees for select to authenticated using (true);
create policy "join" on public.meetup_attendees for insert to authenticated with check (dad_id = auth.uid());
create policy "leave" on public.meetup_attendees for delete to authenticated using (dad_id = auth.uid());

create policy "read my chats" on public.chats for select to authenticated using (public.is_chat_member(id));
create policy "read chat members" on public.chat_members for select to authenticated using (public.is_chat_member(chat_id));

create policy "read my messages" on public.messages for select to authenticated using (public.is_chat_member(chat_id));
create policy "send messages" on public.messages for insert to authenticated
  with check (from_id = auth.uid() and public.is_chat_member(chat_id));

create policy "my blocks" on public.blocks for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy "file reports" on public.reports for insert to authenticated with check (reporter_id = auth.uid());

-- Live chat updates
alter publication supabase_realtime add table public.messages;

-- Profile photos (up to 6 per dad). Anyone can view; dads upload only to their own folder.
alter table public.profiles add column photos text[] not null default '{}'
  check (cardinality(photos) <= 6);
insert into storage.buckets (id, name, public) values ('photos', 'photos', true);
create policy "upload own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Photos: only pictures, at most 5 MB each.
update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/heic', 'image/webp']
  where id = 'photos';

-- Only signed-in dads can call the helper functions.
revoke execute on function public.is_chat_member(uuid), public.open_direct_chat(uuid),
  public.delete_my_account() from public, anon;
revoke execute on function public.on_meetup_created(), public.on_attendee_change() from public, anon, authenticated;
grant execute on function public.is_chat_member(uuid), public.open_direct_chat(uuid),
  public.delete_my_account() to authenticated;
