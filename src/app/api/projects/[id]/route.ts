import { createClient } from "@/lib/supabase/server";
import { createPublicSlug } from "@/lib/slug";
import { NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { action?: string };

  if (body.action !== "publish") {
    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from("projects")
    .select("id, user_id, status, public_slug")
    .eq("id", id)
    .single();

  if (fetchError || !existing || existing.user_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.status === "published") {
    return NextResponse.json({
      slug: existing.public_slug,
      status: existing.status,
    });
  }

  const slug = existing.public_slug ?? createPublicSlug();

  const { data: updated, error: updateError } = await supabase
    .from("projects")
    .update({
      status: "published" as never,
      public_slug: slug,
      published_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("public_slug, status")
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: updateError?.message ?? "Failed to publish" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    slug: updated.public_slug,
    status: updated.status,
  });
}
