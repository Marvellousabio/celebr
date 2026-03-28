import { CelebrationPlayer } from "@/components/celebration/CelebrationPlayer";

export const dynamic = "force-dynamic";
import { createClient } from "@/lib/supabase/server";
import type { SceneRow } from "@/types/database";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export default async function TvPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("id, title, honoree_name, status, public_slug")
    .eq("public_slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!project?.public_slug) {
    notFound();
  }

  const { data: scenes } = await supabase
    .from("scenes")
    .select("*")
    .eq("project_id", project.id)
    .order("scene_index", { ascending: true });

  return (
    <CelebrationPlayer
      scenes={(scenes ?? []) as SceneRow[]}
      honoreeName={project.honoree_name}
      title={project.title}
      publicSlug={project.public_slug}
      tvMode
    />
  );
}
