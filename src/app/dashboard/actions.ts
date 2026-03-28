"use server";

import { createClient } from "@/lib/supabase/server";
import { createPublicSlug } from "@/lib/slug";
import { redirect } from "next/navigation";

export async function publishProject(formData: FormData) {
  const id = String(formData.get("projectId") ?? "");
  if (!id) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const slug = createPublicSlug();

  await supabase
    .from("projects")
    .update({
      status: "published",
      public_slug: slug,
      published_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  redirect("/dashboard");
}
