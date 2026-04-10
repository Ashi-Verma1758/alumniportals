import { HttpError, jsonError, jsonOk } from "@/lib/http";
import { requireApiUser } from "@/lib/auth";
import { DIRECTORY_PAGE_SIZE } from "@/lib/constants";
import { searchSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const { supabase } = await requireApiUser();
    const url = new URL(request.url);
    const parsed = searchSchema.safeParse({
      query: url.searchParams.get("query") || "",
      company: url.searchParams.get("company") || "",
      batch: url.searchParams.get("batch") || "",
      sort: url.searchParams.get("sort") || "relevance",
      page: url.searchParams.get("page") || "1",
    });

    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message || "Invalid search filters.");
    }

    const pageSize = DIRECTORY_PAGE_SIZE;
    const { data, error } = await supabase.rpc("search_profiles", {
      search_term: parsed.data.query || null,
      company_filter: parsed.data.company || null,
      batch_filter: parsed.data.batch,
      sort_option: parsed.data.sort,
      page_offset: (parsed.data.page - 1) * pageSize,
      page_size: pageSize + 1,
    });

    if (error) {
      throw new HttpError(400, error.message);
    }

    const profiles = (data ?? []).slice(0, pageSize);

    return jsonOk({
      profiles,
      meta: {
        page: parsed.data.page,
        pageSize,
        hasNextPage: (data?.length ?? 0) > pageSize,
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
