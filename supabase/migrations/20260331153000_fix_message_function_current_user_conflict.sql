create or replace function public.ensure_conversation(peer_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  viewer_id uuid := auth.uid();
  normalized_ids uuid[];
  conversation_uuid uuid;
begin
  if viewer_id is null then
    raise exception 'Authentication required';
  end if;

  if peer_id is null or peer_id = viewer_id then
    raise exception 'A valid peer is required';
  end if;

  select array_agg(member_id order by member_id::text)
  into normalized_ids
  from unnest(array[viewer_id, peer_id]) as members(member_id);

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
  viewer_id uuid := auth.uid();
begin
  if viewer_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.conversations
    where id = conversation_uuid
      and viewer_id = any(participants)
  ) then
    raise exception 'Conversation not found';
  end if;

  update public.messages
  set read_at = timezone('utc', now())
  where conversation_id = conversation_uuid
    and receiver_id = viewer_id
    and read_at is null;
end;
$$;

grant execute on function public.mark_conversation_read(uuid) to authenticated;
