import { requireApiUser } from "@/lib/auth";
import { HttpError, jsonError, jsonOk } from "@/lib/http";
import { uuidRouteParamSchema } from "@/lib/validations";

async function resolveEventId(params: Promise<{ id: string }>) {
  const parsed = uuidRouteParamSchema.safeParse(await params);

  if (!parsed.success) {
    throw new HttpError(400, parsed.error.issues[0]?.message || "Invalid event id.");
  }

  return parsed.data.id;
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const eventId = await resolveEventId(context.params);
    const { supabase, user } = await requireApiUser();

    const { data: existingRsvp, error: existingError } = await supabase
      .from("event_rsvps")
      .select("event_id")
      .eq("event_id", eventId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingError) {
      throw new HttpError(400, existingError.message);
    }

    if (existingRsvp) {
      const { error } = await supabase
        .from("event_rsvps")
        .delete()
        .eq("event_id", eventId)
        .eq("user_id", user.id);

      if (error) {
        throw new HttpError(400, error.message);
      }

      return jsonOk({ attending: false });
    }

    const { error } = await supabase.from("event_rsvps").insert({
      event_id: eventId,
      user_id: user.id,
    });

    if (error) {
      throw new HttpError(400, error.message);
    }

    return jsonOk({ attending: true });
  } catch (error) {
    return jsonError(error);
  }
}
