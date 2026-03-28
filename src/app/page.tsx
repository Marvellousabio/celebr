import { cn } from "@/lib/utils";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(251,191,36,0.14),transparent_45%),radial-gradient(circle_at_80%_10%,rgba(245,158,11,0.1),transparent_40%),linear-gradient(to_bottom,#040404,#080808)]" />
      <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12">
        <span className="text-sm font-semibold tracking-[0.2em] text-amber-400">
          CELEBR8
        </span>
        <nav className="flex items-center gap-4 text-sm text-neutral-300">
          <Link href="/login" className="hover:text-white">
            Log in
          </Link>
          <Link
            href="/signup"
            className={cn(
              "inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-neutral-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400",
            )}
          >
            Start free
          </Link>
        </nav>
      </header>
      <section className="relative z-10 mx-auto flex max-w-4xl flex-1 flex-col justify-center px-6 pb-24 text-center md:px-12">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-amber-400/90">
          AI cinematic celebrations
        </p>
        <h1 className="mt-6 text-4xl font-semibold leading-tight text-white md:text-6xl">
          Five answers. A full-screen story the whole room can feel.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-neutral-400 md:text-xl">
          Celebr8 turns birthdays, anniversaries, and milestones into a golden,
          narrated experience — ready for the web, the projector, and the TV
          in the corner.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex min-w-[180px] items-center justify-center rounded-xl bg-amber-500 px-6 py-3 text-base font-semibold text-neutral-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400"
          >
            Create a celebration
          </Link>
          <Link
            href="/login"
            className="inline-flex min-w-[140px] items-center justify-center rounded-xl border border-neutral-700 bg-neutral-800 px-6 py-3 text-base font-semibold text-neutral-100 hover:bg-neutral-700"
          >
            I have an account
          </Link>
        </div>
      </section>
    </main>
  );
}
