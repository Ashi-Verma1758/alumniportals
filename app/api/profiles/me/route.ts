import { HttpError, jsonError, jsonOk } from "@/lib/http";
import { requireApiUser } from "@/lib/auth";
import { PROFILE_SELECT } from "@/lib/selects";
import { profileSchema } from "@/lib/validations";

export async function GET() {
  try {
    const { supabase, user } = await requireApiUser();
    const { data, error } = await supabase
      .from("profiles")
      .select(PROFILE_SELECT)
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      throw new HttpError(400, error.message);
    }

    if (!data) {
      throw new HttpError(404, "Profile not found.");
    }

    return jsonOk({ profile: data });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase, user } = await requireApiUser();
    const parsedBody = profileSchema.safeParse(await request.json());

    if (!parsedBody.success) {
      throw new HttpError(400, parsedBody.error.issues[0]?.message || "Invalid profile payload.");
    }

    const values = parsedBody.data;
    const avatarBucketPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/`;

    if (values.avatar_url && !values.avatar_url.startsWith(avatarBucketPrefix)) {
      throw new HttpError(400, "Avatar must be uploaded to the alumni portal storage bucket.");
    }

    if (values.email !== user.email) {
      const { error: authError } = await supabase.auth.updateUser({ email: values.email });
      if (authError) {
        throw new HttpError(400, authError.message);
      }
    }

    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: user.id,
          name: values.name,
          email: values.email,
          batch: values.batch,
          company: values.company,
          skills: values.skills,
          bio: values.bio,
          avatar_url: values.avatar_url,
        },
        { onConflict: "id" },
      )
      .select(PROFILE_SELECT)
      .single();

    if (error) {
      throw new HttpError(400, error.message);
    }

    return jsonOk({ profile: data });
  } catch (error) {
    return jsonError(error);
  }
}
