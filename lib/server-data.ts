import type { SupabaseClient, User } from "@supabase/supabase-js";

import {
  EVENT_SELECT,
  PROFILE_PREVIEW_SELECT,
  PROFILE_SELECT,
  PROFILE_SHELL_SELECT,
} from "@/lib/selects";
import type { Database } from "@/types/database";
import type {
  AppShellUser,
  ConversationSummary,
  EventFeedItem,
  EventRecord,
  EventRsvp,
  Message,
  Profile,
  ProfilePreview,
} from "@/types";

type TypedSupabaseClient = SupabaseClient;
type ConversationSummaryRow =
  Database["public"]["Functions"]["list_conversation_summaries"]["Returns"][number];

function buildFallbackProfile(user: User): Profile {
  return {
    id: user.id,
    name:
      typeof user.user_metadata.name === "string" ? user.user_metadata.name : "",
    email: user.email || "",
    batch: null,
    company: null,
    skills: [],
    bio: null,
    avatar_url: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function mapConversationSummaryRow(
  row: ConversationSummaryRow,
): ConversationSummary {
  const otherParticipant: ProfilePreview | null = row.other_participant_id
    ? {
        id: row.other_participant_id,
        name: row.other_participant_name || "Alumni member",
        company: row.other_participant_company,
        batch: row.other_participant_batch,
        avatar_url: row.other_participant_avatar_url,
      }
    : null;

  const lastMessage: Message | null = row.last_message_id
    ? {
        id: row.last_message_id,
        conversation_id: row.id,
        content: row.last_message_content || "",
        created_at: row.last_message_created_at || row.updated_at,
        read_at: row.last_message_read_at,
        receiver_id: row.last_message_receiver_id || "",
        sender_id: row.last_message_sender_id || "",
      }
    : null;

  return {
    id: row.id,
    lastMessage,
    otherParticipant,
    participants: row.participants,
    unreadCount: Number(row.unread_count ?? 0),
    updatedAt: row.updated_at,
  };
}

async function hydrateEvents(
  supabase: TypedSupabaseClient,
  events: EventRecord[],
  userId: string,
): Promise<EventFeedItem[]> {
  if (events.length === 0) {
    return [];
  }

  const creatorIds = Array.from(new Set(events.map((event) => event.created_by)));
  const eventIds = events.map((event) => event.id);

  const [profileResult, rsvpResult] = await Promise.all([
    supabase
      .from("profiles")
      .select(PROFILE_PREVIEW_SELECT)
      .in("id", creatorIds),
    supabase
      .from("event_rsvps")
      .select("event_id,user_id")
      .in("event_id", eventIds),
  ]);

  if (profileResult.error) {
    throw profileResult.error;
  }

  if (rsvpResult.error) {
    throw rsvpResult.error;
  }

  const profiles = (profileResult.data ?? []) as ProfilePreview[];
  const rsvps = (rsvpResult.data ?? []) as Pick<EventRsvp, "event_id" | "user_id">[];
  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
  const rsvpMap = new Map<string, { count: number; hasUser: boolean }>();

  for (const rsvp of rsvps) {
    const current = rsvpMap.get(rsvp.event_id) ?? { count: 0, hasUser: false };
    current.count += 1;
    if (rsvp.user_id === userId) {
      current.hasUser = true;
    }
    rsvpMap.set(rsvp.event_id, current);
  }

  return events.map((event) => {
    const stats = rsvpMap.get(event.id) ?? { count: 0, hasUser: false };

    return {
      ...event,
      creator: profileMap.get(event.created_by) ?? null,
      rsvpCount: stats.count,
      userHasRsvped: stats.hasUser,
    };
  });
}

export async function getViewerShellUser(
  supabase: TypedSupabaseClient,
  user: User,
): Promise<AppShellUser> {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_SHELL_SELECT)
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return {
    email: user.email || "",
    name:
      data?.name ||
      (typeof user.user_metadata.name === "string" ? user.user_metadata.name : null),
    avatarUrl: data?.avatar_url,
  };
}

export async function getCurrentProfile(
  supabase: TypedSupabaseClient,
  user: User,
): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data as Profile | null) ?? buildFallbackProfile(user);
}

export async function getProfileById(
  supabase: TypedSupabaseClient,
  profileId: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .eq("id", profileId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data as Profile | null) ?? null;
}

export async function getConversationSummaries(
  supabase: TypedSupabaseClient,
): Promise<ConversationSummary[]> {
  const { data, error } = await supabase.rpc("list_conversation_summaries");

  if (error) {
    throw error;
  }

  return ((data ?? []) as ConversationSummaryRow[]).map(mapConversationSummaryRow);
}

export async function getEventFeed(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<EventFeedItem[]> {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .order("date", { ascending: true });

  if (error) {
    throw error;
  }

  return hydrateEvents(supabase, (data ?? []) as EventRecord[], userId);
}

export async function getEventById(
  supabase: TypedSupabaseClient,
  userId: string,
  eventId: string,
): Promise<EventFeedItem | null> {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("id", eventId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const [event] = await hydrateEvents(supabase, [data as EventRecord], userId);
  return event ?? null;
}
