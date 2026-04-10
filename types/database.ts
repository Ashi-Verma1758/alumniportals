export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      conversations: {
        Row: {
          created_at: string;
          id: string;
          last_message_at: string;
          participant_key: string;
          participant_one: string;
          participant_two: string;
          participants: string[];
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          last_message_at?: string;
          participant_key?: string;
          participant_one: string;
          participant_two: string;
          participants?: string[];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          last_message_at?: string;
          participant_key?: string;
          participant_one?: string;
          participant_two?: string;
          participants?: string[];
          updated_at?: string;
        };
      };
      event_rsvps: {
        Row: {
          created_at: string;
          event_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          event_id: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          user_id?: string;
        };
      };
      events: {
        Row: {
          created_at: string;
          created_by: string;
          date: string;
          description: string;
          id: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string;
          date: string;
          description: string;
          id?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string;
          date?: string;
          description?: string;
          id?: string;
          title?: string;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          content: string;
          conversation_id: string;
          created_at: string;
          id: string;
          read_at: string | null;
          receiver_id: string;
          sender_id: string;
        };
        Insert: {
          content: string;
          conversation_id: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          receiver_id: string;
          sender_id?: string;
        };
        Update: {
          content?: string;
          conversation_id?: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          receiver_id?: string;
          sender_id?: string;
        };
      };
      notifications: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          kind: string;
          metadata: Json;
          read_at: string | null;
          title: string;
          user_id: string;
        };
        Insert: {
          body?: string;
          created_at?: string;
          id?: string;
          kind: string;
          metadata?: Json;
          read_at?: string | null;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          kind?: string;
          metadata?: Json;
          read_at?: string | null;
          title?: string;
          user_id?: string;
        };
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          batch: number | null;
          bio: string | null;
          company: string | null;
          created_at: string;
          email: string;
          id: string;
          name: string;
          skills: string[];
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          batch?: number | null;
          bio?: string | null;
          company?: string | null;
          created_at?: string;
          email: string;
          id: string;
          name?: string;
          skills?: string[];
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          batch?: number | null;
          bio?: string | null;
          company?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          name?: string;
          skills?: string[];
          updated_at?: string;
        };
      };
    };
    Functions: {
      ensure_conversation: {
        Args: {
          peer_id: string;
        };
        Returns: string;
      };
      mark_conversation_read: {
        Args: {
          conversation_uuid: string;
        };
        Returns: undefined;
      };
      list_conversation_summaries: {
        Args: Record<PropertyKey, never>;
        Returns: {
          id: string;
          last_message_content: string | null;
          last_message_created_at: string | null;
          last_message_id: string | null;
          last_message_read_at: string | null;
          last_message_receiver_id: string | null;
          last_message_sender_id: string | null;
          other_participant_avatar_url: string | null;
          other_participant_batch: number | null;
          other_participant_company: string | null;
          other_participant_id: string | null;
          other_participant_name: string | null;
          participants: string[];
          unread_count: number;
          updated_at: string;
        }[];
      };
      search_profiles: {
        Args: {
          batch_filter?: number | null;
          company_filter?: string | null;
          page_offset?: number | null;
          page_size?: number | null;
          search_term?: string | null;
          sort_option?: string | null;
        };
        Returns: {
          avatar_url: string | null;
          batch: number | null;
          bio: string | null;
          company: string | null;
          created_at: string;
          email: string;
          id: string;
          name: string;
          skills: string[];
          updated_at: string;
        }[];
      };
    };
  };
}
