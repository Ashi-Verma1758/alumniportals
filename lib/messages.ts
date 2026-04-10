import type { ConversationSummary, Message } from "@/types";

export function dedupeMessages(messages: Message[]) {
  return Array.from(
    new Map(messages.map((message) => [message.id, message])).values(),
  ).sort(
    (left, right) =>
      new Date(left.created_at).getTime() - new Date(right.created_at).getTime(),
  );
}

function sortConversationSummaries(conversations: ConversationSummary[]) {
  return [...conversations].sort(
    (left, right) =>
      new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

export function mergeMessageIntoConversationSummaries(
  conversations: ConversationSummary[],
  message: Message,
  userId: string,
) {
  let found = false;

  const nextConversations = conversations.map((conversation) => {
    if (conversation.id !== message.conversation_id) {
      return conversation;
    }

    found = true;

    return {
      ...conversation,
      lastMessage: message,
      updatedAt: message.created_at,
      unreadCount:
        message.receiver_id === userId && !message.read_at
          ? conversation.unreadCount + 1
          : 0,
    };
  });

  return {
    conversations: sortConversationSummaries(nextConversations),
    found,
  };
}

export function markConversationReadInSummaries(
  conversations: ConversationSummary[],
  conversationId: string,
  userId: string,
) {
  const readAt = new Date().toISOString();

  return sortConversationSummaries(
    conversations.map((conversation) => {
      if (conversation.id !== conversationId) {
        return conversation;
      }

      return {
        ...conversation,
        unreadCount: 0,
        lastMessage:
          conversation.lastMessage &&
          conversation.lastMessage.receiver_id === userId &&
          !conversation.lastMessage.read_at
            ? {
                ...conversation.lastMessage,
                read_at: readAt,
              }
            : conversation.lastMessage,
      };
    }),
  );
}
