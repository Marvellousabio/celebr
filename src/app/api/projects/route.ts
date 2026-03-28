import { generateCelebrationScript } from "@/lib/ai/generate-script";
import { createClient } from "@/lib/supabase/server";
import { createContributorToken, createPublicSlug } from "@/lib/slug";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    title: string;
    honoreeName: string;
    occasionType?: string;
    publish?: boolean;
    answers?: Record<string, string>;
  };

  if (!body.title?.trim() || !body.honoreeName?.trim()) {
    return NextResponse.json(
      { error: "title and honoreeName are required" },
      { status: 400 },
    );
  }

  const answers = body.answers ?? {};

  const { data: project, error: insertError } = await supabase
    .from("projects")
    .insert({
      user_id: user.id,
      title: body.title.trim(),
      honoree_name: body.honoreeName.trim(),
      occasion_type: (body.occasionType ?? "birthday") as never,
      user_answers: answers,
      status: "generating",
      contributor_token: createContributorToken(),
    })
    .select("id, public_slug, status")
    .single();

  if (insertError || !project) {
    return NextResponse.json(
      { error: insertError?.message ?? "Failed to create project" },
      { status: 500 },
    );
  }

  const gen = await generateCelebrationScript({
    honoreeName: body.honoreeName.trim(),
    title: body.title.trim(),
    occasionType: body.occasionType ?? "birthday",
    answers,
  });

  await supabase.from("scenes").delete().eq("project_id", project.id);

  const sceneRows = gen.scenes.map((s) => ({
    project_id: project.id,
    scene_index: s.scene_index,
    scene_type: s.scene_type as never,
    duration_seconds: s.duration_seconds,
    ai_copy: s.ai_copy,
    voiceover_text: s.voiceover_text,
    background_image_url:
      s.scene_type === "memory" ? (answers.heroImageUrl ?? null) : null,
  }));

  const { error: sceneError } = await supabase.from("scenes").insert(sceneRows);

  if (sceneError) {
    return NextResponse.json(
      { error: sceneError.message },
      { status: 500 },
    );
  }

  const slug = body.publish ? createPublicSlug() : null;
  const nextStatus = body.publish ? "published" : "ready";

  const { data: updated, error: updateError } = await supabase
    .from("projects")
    .update({
      ai_script: gen.ai_script as never,
      status: nextStatus as never,
      public_slug: slug,
      published_at: body.publish ? new Date().toISOString() : null,
    })
    .eq("id", project.id)
    .select("id, public_slug, status")
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: updateError?.message ?? "Failed to finalize project" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    id: updated.id,
    slug: updated.public_slug,
    status: updated.status,
  });
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, title, honoree_name, status, public_slug, created_at, updated_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ projects: data });
}
