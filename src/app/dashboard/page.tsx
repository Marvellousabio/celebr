import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardActions } from "./dashboard-actions";
import { PublishForm } from "./publish-form";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: projects } = await supabase
    .from("projects")
    .select("id, title, honoree_name, status, public_slug, created_at")
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-10">
      <header className="flex flex-col gap-4 border-b border-neutral-800 pb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-amber-400">
            DASHBOARD
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            Your celebrations
          </h1>
          <p className="mt-2 text-neutral-400">
            {user.email ? `Signed in as ${user.email}` : "Welcome back"}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/create"
            className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400"
          >
            New celebration
          </Link>
          <DashboardActions />
        </div>
      </header>

      <section className="mt-10 space-y-4">
        {projects?.length ? (
          projects.map((p) => (
            <article
              key={p.id}
              className="flex flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <h2 className="text-lg font-semibold text-white">{p.title}</h2>
                <p className="text-sm text-neutral-400">
                  Honoring {p.honoree_name} ·{" "}
                  <span className="capitalize">{p.status}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status === "published" && p.public_slug ? (
                  <>
                    <Link
                      href={`/c/${p.public_slug}`}
                      className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-200 hover:bg-white/5"
                    >
                      Open web
                    </Link>
                    <Link
                      href={`/tv/${p.public_slug}`}
                      className="rounded-lg border border-amber-500/40 px-4 py-2 text-sm text-amber-200 hover:bg-amber-500/10"
                    >
                      TV mode
                    </Link>
                  </>
                ) : null}
                {p.status === "ready" ? <PublishForm projectId={p.id} /> : null}
              </div>
            </article>
          ))
        ) : (
          <p className="text-neutral-500">
            No celebrations yet. Start your first one — it only takes five
            answers.
          </p>
        )}
      </section>
    </main>
  );
}
