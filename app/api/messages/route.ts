import { requireApiUser } from "@/lib/auth";
import { HttpError, jsonError, jsonOk } from "@/lib/http";
import { getConversationSummaries } from "@/lib/server-data";
import { MESSAGE_SELECT } from "@/lib/selects";
import { messageSchema, readConversationSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const { supabase } = await requireApiUser();
    const url = new URL(request.url);
    const conversationId = url.searchParams.get("conversationId");

    if (!conversationId) {
      const conversations = await getConversationSummaries(supabase);
      return jsonOk({ conversations });
    }

    const parsed = readConversationSchema.safeParse({ conversationId });
    if (!parsed.success) {
      throw new HttpError(400, "Invalid conversation id.");
    }

    const { error: markError } = await supabase.rpc("mark_conversation_read", {
      conversation_uuid: parsed.data.conversationId,
    });

    if (markError) {
      throw new HttpError(400, markError.message);
    }

    const { data, error } = await supabase
      .from("messages")
      .select(MESSAGE_SELECT)
      .eq("conversation_id", parsed.data.conversationId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new HttpError(400, error.message);
    }

    return jsonOk({ messages: data ?? [] });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireApiUser();
    const parsed = messageSchema.safeParse(await request.json());

    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message || "Invalid message payload.");
    }

    const { conversationId, content, receiverId } = parsed.data;

    if (receiverId === user.id) {
      throw new HttpError(400, "You cannot message yourself.");
    }

    let resolvedConversationId = conversationId;

    if (!resolvedConversationId) {
      const { data, error } = await supabase.rpc("ensure_conversation", { peer_id: receiverId });
      if (error || !data) {
        throw new HttpError(400, error?.message || "Could not create conversation.");
      }
      resolvedConversationId = data;
    }

    const { data: message, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: resolvedConversationId,
        sender_id: user.id,
        receiver_id: receiverId,
        content,
      })
      .select(MESSAGE_SELECT)
      .single();

    if (error) {
      throw new HttpError(400, error.message);
    }

    return jsonOk({ conversationId: resolvedConversationId, message });
  } catch (error) {
    return jsonError(error);
  }
}
