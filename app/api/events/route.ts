import { requireApiUser } from "@/lib/auth";
import { HttpError, jsonError, jsonOk } from "@/lib/http";
import { getEventById, getEventFeed } from "@/lib/server-data";
import { eventSchema } from "@/lib/validations";

export async function GET() {
  try {
    const { supabase, user } = await requireApiUser();
    const events = await getEventFeed(supabase, user.id);
    return jsonOk({ events });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireApiUser();
    const parsed = eventSchema.safeParse(await request.json());

    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message || "Invalid event payload.");
    }

    const { data, error } = await supabase
      .from("events")
      .insert({
        title: parsed.data.title,
        description: parsed.data.description,
        date: parsed.data.date,
        created_by: user.id,
      })
      .select("id")
      .single();

    if (error) {
      throw new HttpError(400, error.message);
    }

    const event = await getEventById(supabase, user.id, data.id);

    if (!event) {
      throw new HttpError(500, "Event created but could not be loaded.");
    }

    return jsonOk({ event });
  } catch (error) {
    return jsonError(error);
  }
}
