import { cn } from "@/lib/utils";
import type { InputHTMLAttributes } from "react";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-neutral-700 bg-neutral-900/80 px-4 py-3 text-neutral-100 placeholder:text-neutral-500 focus:border-amber-400/60 focus:outline-none focus:ring-2 focus:ring-amber-400/30",
        className,
      )}
      {...props}
    />
  );
}
