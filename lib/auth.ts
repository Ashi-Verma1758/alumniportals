import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { HttpError } from "@/lib/http";

export async function getOptionalUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabase, user };
}

export async function requireUser() {
  const { supabase, user } = await getOptionalUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function requireApiUser() {
  const { supabase, user } = await getOptionalUser();

  if (!user) {
    throw new HttpError(401, "Authentication required.");
  }

  return { supabase, user };
}
