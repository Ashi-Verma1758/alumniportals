create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null unique,
  batch integer,
  company text,
  skills text[] not null default '{}',
  bio text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  search_document tsvector not null default ''::tsvector,
  constraint profiles_batch_check check (batch is null or batch between 1950 and 2100)
);

create index profiles_search_document_idx on public.profiles using gin (search_document);
create index profiles_skills_gin_idx on public.profiles using gin (skills);
create index profiles_name_trgm_idx on public.profiles using gin (name gin_trgm_ops);
create index profiles_company_trgm_idx on public.profiles using gin (company gin_trgm_ops);
create index profiles_batch_idx on public.profiles (batch);
create index profiles_updated_at_idx on public.profiles (updated_at desc);

create or replace function public.update_profile_search_document()
returns trigger
language plpgsql
as $$
begin
  new.search_document :=
    setweight(to_tsvector('simple'::regconfig, coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(new.company, '')), 'B') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(array_to_string(new.skills, ' '), '')), 'A') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(new.bio, '')), 'C');

  return new;
end;
$$;

create trigger profiles_update_search_document
before insert or update of name, company, skills, bio on public.profiles
for each row
execute function public.update_profile_search_document();

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  participant_one uuid not null references auth.users (id) on delete cascade,
  participant_two uuid not null references auth.users (id) on delete cascade,
  participants uuid[] not null default '{}',
  participant_key text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  last_message_at timestamptz not null default timezone('utc', now()),
  constraint conversations_no_self_chat check (participant_one <> participant_two),
  constraint conversations_two_participants check (cardinality(participants) = 2)
);

create index conversations_participants_idx on public.conversations using gin (participants);
create index conversations_last_message_idx on public.conversations (last_message_at desc);
create trigger conversations_set_updated_at
before update on public.conversations
for each row
execute function public.set_updated_at();

create or replace function public.sync_conversation_participants()
returns trigger
language plpgsql
as $$
declare
  normalized_ids uuid[];
begin
  select array_agg(id order by id::text)
  into normalized_ids
  from unnest(array[new.participant_one, new.participant_two]) as id;

  new.participants = normalized_ids;
  new.participant_key = normalized_ids[1]::text || ':' || normalized_ids[2]::text;
  return new;
end;
$$;

create trigger conversations_sync_participants
before insert or update on public.conversations
for each row
execute function public.sync_conversation_participants();

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  receiver_id uuid not null references auth.users (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default timezone('utc', now()),
  read_at timestamptz,
  constraint messages_not_empty check (char_length(trim(content)) between 1 and 2000),
  constraint messages_no_self_send check (sender_id <> receiver_id)
);

create index messages_conversation_created_idx on public.messages (conversation_id, created_at desc);
create index messages_receiver_unread_idx
on public.messages (receiver_id, conversation_id, created_at desc)
where read_at is null;

create or replace function public.validate_message_against_conversation()
returns trigger
language plpgsql
as $$
declare
  conversation_participants uuid[];
begin
  select participants
  into conversation_participants
  from public.conversations
  where id = new.conversation_id;

  if conversation_participants is null then
    raise exception 'Conversation does not exist';
  end if;

  if not (new.sender_id = any(conversation_participants) and new.receiver_id = any(conversation_participants)) then
    raise exception 'Message participants do not match the conversation';
  end if;

  return new;
end;
$$;

create trigger messages_validate_participants
before insert on public.messages
for each row
execute function public.validate_message_against_conversation();

create or replace function public.touch_conversation_from_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set last_message_at = new.created_at,
      updated_at = timezone('utc', now())
  where id = new.conversation_id;

  insert into public.notifications (user_id, kind, title, body, metadata)
  values (
    new.receiver_id,
    'message',
    'New message',
    left(new.content, 160),
    jsonb_build_object('conversation_id', new.conversation_id, 'message_id', new.id)
  );

  return new;
end;
$$;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  date timestamptz not null,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint events_title_length check (char_length(trim(title)) between 3 and 120),
  constraint events_description_length check (char_length(trim(description)) between 10 and 2000)
);

create index events_date_idx on public.events (date asc);
create index events_creator_idx on public.events (created_by);
create index events_creator_date_idx on public.events (created_by, date asc);
create trigger events_set_updated_at
before update on public.events
for each row
execute function public.set_updated_at();

create table public.event_rsvps (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (event_id, user_id)
);

create index event_rsvps_user_idx on public.event_rsvps (user_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index notifications_user_created_idx on public.notifications (user_id, created_at desc);
create trigger messages_touch_conversation
after insert on public.messages
for each row
execute function public.touch_conversation_from_message();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

create or replace function public.handle_user_email_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set email = coalesce(new.email, old.email)
  where id = new.id;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create trigger on_auth_user_email_updated
after update of email on auth.users
for each row
when (old.email is distinct from new.email)
execute function public.handle_user_email_update();

create or replace function public.ensure_conversation(peer_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user uuid := auth.uid();
  normalized_ids uuid[];
  conversation_uuid uuid;
begin
  if current_user is null then
    raise exception 'Authentication required';
  end if;

  if peer_id is null or peer_id = current_user then
    raise exception 'A valid peer is required';
  end if;

  select array_agg(id order by id::text)
  into normalized_ids
  from unnest(array[current_user, peer_id]) as id;

  insert into public.conversations (
    participant_one,
    participant_two,
    participants,
    participant_key
  )
  values (
    normalized_ids[1],
    normalized_ids[2],
    normalized_ids,
    normalized_ids[1]::text || ':' || normalized_ids[2]::text
  )
  on conflict (participant_key) do update
    set updated_at = timezone('utc', now())
  returning id into conversation_uuid;

  return conversation_uuid;
end;
$$;

grant execute on function public.ensure_conversation(uuid) to authenticated;

create or replace function public.mark_conversation_read(conversation_uuid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user uuid := auth.uid();
begin
  if current_user is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.conversations
    where id = conversation_uuid
      and current_user = any(participants)
  ) then
    raise exception 'Conversation not found';
  end if;

  update public.messages
  set read_at = timezone('utc', now())
  where conversation_id = conversation_uuid
    and receiver_id = current_user
    and read_at is null;
end;
$$;

grant execute on function public.mark_conversation_read(uuid) to authenticated;

create or replace function public.list_conversation_summaries()
returns table (
  id uuid,
  participants uuid[],
  updated_at timestamptz,
  other_participant_id uuid,
  other_participant_name text,
  other_participant_company text,
  other_participant_batch integer,
  other_participant_avatar_url text,
  last_message_id uuid,
  last_message_content text,
  last_message_created_at timestamptz,
  last_message_sender_id uuid,
  last_message_receiver_id uuid,
  last_message_read_at timestamptz,
  unread_count bigint
)
language sql
stable
security invoker
as $$
  with mine as (
    select
      c.id,
      c.participants,
      c.last_message_at as updated_at,
      case
        when c.participant_one = auth.uid() then c.participant_two
        else c.participant_one
      end as other_participant_id
    from public.conversations c
    where auth.uid() = any(c.participants)
  )
  select
    mine.id,
    mine.participants,
    mine.updated_at,
    profile.id as other_participant_id,
    profile.name as other_participant_name,
    profile.company as other_participant_company,
    profile.batch as other_participant_batch,
    profile.avatar_url as other_participant_avatar_url,
    message.id as last_message_id,
    message.content as last_message_content,
    message.created_at as last_message_created_at,
    message.sender_id as last_message_sender_id,
    message.receiver_id as last_message_receiver_id,
    message.read_at as last_message_read_at,
    coalesce(unread.unread_count, 0)::bigint as unread_count
  from mine
  left join public.profiles profile
    on profile.id = mine.other_participant_id
  left join lateral (
    select
      m.id,
      m.content,
      m.created_at,
      m.sender_id,
      m.receiver_id,
      m.read_at
    from public.messages m
    where m.conversation_id = mine.id
    order by m.created_at desc
    limit 1
  ) message on true
  left join lateral (
    select count(*) as unread_count
    from public.messages m
    where m.conversation_id = mine.id
      and m.receiver_id = auth.uid()
      and m.read_at is null
  ) unread on true
  order by mine.updated_at desc;
$$;

grant execute on function public.list_conversation_summaries() to authenticated;

create or replace function public.search_profiles(
  search_term text default null,
  company_filter text default null,
  batch_filter integer default null,
  sort_option text default 'relevance',
  page_offset integer default 0,
  page_size integer default 24
)
returns table (
  id uuid,
  name text,
  email text,
  batch integer,
  company text,
  skills text[],
  bio text,
  avatar_url text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security invoker
as $$
  with input as (
    select
      nullif(trim(search_term), '') as q,
      nullif(trim(company_filter), '') as company,
      batch_filter as batch,
      coalesce(nullif(trim(sort_option), ''), 'relevance') as sort,
      greatest(coalesce(page_offset, 0), 0) as page_offset,
      greatest(least(coalesce(page_size, 24), 50), 1) as page_size
  ),
  prepared as (
    select
      q,
      company,
      batch,
      sort,
      page_offset,
      page_size,
      case when q is null then null else websearch_to_tsquery('simple', q) end as query
    from input
  ),
  candidates as (
    select
      p.*,
      prepared.sort,
      case
        when prepared.query is null then 0
        else ts_rank_cd(p.search_document, prepared.query)
      end as rank
    from public.profiles p
    cross join prepared
    where (
      prepared.query is null
      or p.search_document @@ prepared.query
      or p.name ilike '%' || prepared.q || '%'
      or coalesce(p.company, '') ilike '%' || prepared.q || '%'
      or exists (
        select 1
        from unnest(p.skills) as skill
        where skill ilike '%' || prepared.q || '%'
      )
    )
      and (
        prepared.company is null
        or coalesce(p.company, '') ilike '%' || prepared.company || '%'
      )
      and (
        prepared.batch is null
        or p.batch = prepared.batch
      )
  )
  select
    id,
    name,
    email,
    batch,
    company,
    skills,
    bio,
    avatar_url,
    created_at,
    updated_at
  from candidates
  order by
    case when sort = 'name' then lower(name) end asc nulls last,
    case when sort = 'batch_desc' then batch end desc nulls last,
    case when sort = 'batch_asc' then batch end asc nulls last,
    case when sort = 'recent' then updated_at end desc nulls last,
    rank desc,
    updated_at desc
  offset (select page_offset from prepared)
  limit (select page_size from prepared);
$$;

grant execute on function public.search_profiles(text, text, integer, text, integer, integer) to authenticated;

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.notifications enable row level security;

create policy "profiles_are_publicly_readable"
on public.profiles
for select
using (true);

create policy "users_can_insert_own_profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "users_can_update_own_profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "participants_can_view_conversations"
on public.conversations
for select
to authenticated
using (auth.uid() = any(participants));

create policy "participants_can_insert_conversations"
on public.conversations
for insert
to authenticated
with check (auth.uid() = participant_one or auth.uid() = participant_two);

create policy "participants_can_view_messages"
on public.messages
for select
to authenticated
using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "senders_can_insert_messages"
on public.messages
for insert
to authenticated
with check (auth.uid() = sender_id);

create policy "authenticated_users_can_view_events"
on public.events
for select
to authenticated
using (true);

create policy "users_can_create_events"
on public.events
for insert
to authenticated
with check (auth.uid() = created_by);

create policy "owners_can_update_events"
on public.events
for update
to authenticated
using (auth.uid() = created_by)
with check (auth.uid() = created_by);

create policy "owners_can_delete_events"
on public.events
for delete
to authenticated
using (auth.uid() = created_by);

create policy "authenticated_users_can_view_event_rsvps"
on public.event_rsvps
for select
to authenticated
using (true);

create policy "users_can_rsvp_for_themselves"
on public.event_rsvps
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "users_can_cancel_their_own_rsvp"
on public.event_rsvps
for delete
to authenticated
using (auth.uid() = user_id);

create policy "users_can_view_their_notifications"
on public.notifications
for select
to authenticated
using (auth.uid() = user_id);

create policy "users_can_mark_their_notifications"
on public.notifications
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  1048576,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "avatar_images_are_public"
on storage.objects
for select
using (bucket_id = 'avatars');

create policy "users_can_upload_own_avatar"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "users_can_update_own_avatar"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "users_can_delete_own_avatar"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.events;
alter publication supabase_realtime add table public.event_rsvps;
alter publication supabase_realtime add table public.notifications;
