"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function DashboardActions() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/");
        router.refresh();
      }}
      className="rounded-xl border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-200 hover:bg-white/5"
    >
      Sign out
    </button>
  );
}
