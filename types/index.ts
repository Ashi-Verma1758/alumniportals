import type { Database } from "./database";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Message = Database["public"]["Tables"]["messages"]["Row"];
export type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
export type EventRecord = Database["public"]["Tables"]["events"]["Row"];
export type EventRsvp = Database["public"]["Tables"]["event_rsvps"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export type SearchSortOption =
  | "relevance"
  | "name"
  | "batch_desc"
  | "batch_asc"
  | "recent";

export interface AppShellUser {
  email: string;
  name?: string | null;
  avatarUrl?: string | null;
}

export interface ProfilePreview {
  id: string;
  name: string;
  company: string | null;
  batch: number | null;
  avatar_url: string | null;
}

export interface ConversationSummary {
  id: string;
  lastMessage: Message | null;
  otherParticipant: ProfilePreview | null;
  participants: string[];
  unreadCount: number;
  updatedAt: string;
}

export interface EventFeedItem extends EventRecord {
  creator: ProfilePreview | null;
  rsvpCount: number;
  userHasRsvped: boolean;
}

export interface SearchResultMeta {
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
