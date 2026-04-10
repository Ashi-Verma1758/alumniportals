import { requireApiUser } from "@/lib/auth";
import { HttpError, jsonError, jsonOk } from "@/lib/http";
import { getEventById } from "@/lib/server-data";
import { eventSchema, uuidRouteParamSchema } from "@/lib/validations";

async function resolveEventId(params: Promise<{ id: string }>) {
  const parsed = uuidRouteParamSchema.safeParse(await params);

  if (!parsed.success) {
    throw new HttpError(400, parsed.error.issues[0]?.message || "Invalid event id.");
  }

  return parsed.data.id;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const eventId = await resolveEventId(context.params);
    const { supabase, user } = await requireApiUser();
    const parsed = eventSchema.safeParse(await request.json());

    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message || "Invalid event payload.");
    }

    const { data, error } = await supabase
      .from("events")
      .update({
        title: parsed.data.title,
        description: parsed.data.description,
        date: parsed.data.date,
      })
      .eq("id", eventId)
      .select("id")
      .maybeSingle();

    if (error) {
      throw new HttpError(400, error.message);
    }

    if (!data) {
      throw new HttpError(404, "Event not found or you do not have access.");
    }

    const event = await getEventById(supabase, user.id, data.id);

    if (!event) {
      throw new HttpError(404, "Event not found after update.");
    }

    return jsonOk({ event });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const eventId = await resolveEventId(context.params);
    const { supabase } = await requireApiUser();
    const { data, error } = await supabase
      .from("events")
      .delete()
      .eq("id", eventId)
      .select("id")
      .maybeSingle();

    if (error) {
      throw new HttpError(400, error.message);
    }

    if (!data) {
      throw new HttpError(404, "Event not found or you do not have access.");
    }

    return jsonOk({ success: true as const });
  } catch (error) {
    return jsonError(error);
  }
}
