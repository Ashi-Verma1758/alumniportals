"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { dedupeMessages, mergeMessageIntoConversationSummaries } from "@/lib/messages";
import { queryKeys } from "@/lib/query-keys";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { ConversationSummary, Message } from "@/types";

export function useMessageRealtime(userId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();

    const handleMessage = (message: Message) => {
      queryClient.setQueryData<{ messages: Message[] }>(
        queryKeys.messages(message.conversation_id),
        (current) => ({
          messages: dedupeMessages([...(current?.messages ?? []), message]),
        }),
      );

      let foundConversation = false;

      queryClient.setQueryData<{ conversations: ConversationSummary[] }>(
        queryKeys.conversations,
        (current) => {
          if (!current) {
            return current;
          }

          const merged = mergeMessageIntoConversationSummaries(
            current.conversations,
            message,
            userId,
          );

          foundConversation = merged.found;

          return {
            conversations: merged.conversations,
          };
        },
      );

      if (!foundConversation) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.conversations });
      }
    };

    const channel = supabase
      .channel(`messages-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `receiver_id=eq.${userId}`,
        },
        (payload: { new: Message }) => handleMessage(payload.new),
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `sender_id=eq.${userId}`,
        },
        (payload: { new: Message }) => handleMessage(payload.new),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient, userId]);
}
