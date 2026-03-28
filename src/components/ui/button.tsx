import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
}) {
  const variants = {
    primary:
      "bg-amber-500 text-neutral-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20",
    secondary:
      "bg-neutral-800 text-neutral-100 hover:bg-neutral-700 border border-neutral-700",
    ghost: "text-neutral-200 hover:bg-white/10",
  };
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:pointer-events-none disabled:opacity-40",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
