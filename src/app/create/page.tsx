"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useWizardStore } from "@/stores/wizard-store";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const OCCASIONS = [
  { value: "birthday", label: "Birthday" },
  { value: "anniversary", label: "Anniversary" },
  { value: "proposal", label: "Proposal" },
  { value: "graduation", label: "Graduation" },
  { value: "naming", label: "Naming / baby shower" },
  { value: "retirement", label: "Retirement" },
  { value: "custom", label: "Custom" },
] as const;

const STEPS = [
  "Who are we celebrating?",
  "What is the occasion?",
  "A memory to spotlight",
  "Your message",
  "Review & generate",
] as const;

export default function CreatePage() {
  const router = useRouter();
  const { step, setStep, answers, patchAnswers, reset } = useWizardStore();
  const [occasionType, setOccasionType] =
    useState<(typeof OCCASIONS)[number]["value"]>("birthday");
  const [celebrationTitle, setCelebrationTitle] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const title =
        celebrationTitle.trim() ||
        `${answers.honoreeName.trim()}'s ${OCCASIONS.find((o) => o.value === occasionType)?.label ?? "celebration"}`;

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          honoreeName: answers.honoreeName.trim(),
          occasionType,
          publish: false,
          answers: {
            memory: answers.favoriteMoments,
            message: answers.message,
            occasionSummary: answers.occasionSummary,
            heroImageUrl: heroImageUrl.trim() || undefined,
          },
        }),
      });

      const json = (await res.json()) as { error?: string; slug?: string };

      if (!res.ok) {
        setError(json.error ?? "Could not create celebration");
        return;
      }

      reset();
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="text-sm text-neutral-400 hover:text-white"
        >
          ← Dashboard
        </Link>
        <p className="text-xs text-neutral-500">
          Step {step + 1} / {STEPS.length}
        </p>
      </div>

      <div className="mb-2 h-1 overflow-hidden rounded-full bg-neutral-800">
        <div
          className="h-full rounded-full bg-amber-500 transition-[width]"
          style={{
            width: `${((step + 1) / STEPS.length) * 100}%`,
          }}
        />
      </div>

      <h1 className="mt-8 text-2xl font-semibold text-white">
        {STEPS[step]}
      </h1>

      {step === 0 ? (
        <div className="mt-8 space-y-4">
          <Input
            placeholder="Their name"
            value={answers.honoreeName}
            onChange={(e) => patchAnswers({ honoreeName: e.target.value })}
          />
          <div className="flex justify-between gap-3">
            <Button
              variant="ghost"
              disabled={step === 0}
              onClick={() => setStep(Math.max(0, step - 1))}
            >
              Back
            </Button>
            <Button
              disabled={!answers.honoreeName.trim()}
              onClick={() => setStep(1)}
            >
              Continue
            </Button>
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="mt-8 space-y-4">
          <Input
            placeholder="Celebration title (optional)"
            value={celebrationTitle}
            onChange={(e) => setCelebrationTitle(e.target.value)}
          />
          <Textarea
            placeholder="Describe the day, the mood, why this moment matters…"
            value={answers.occasionSummary}
            onChange={(e) => patchAnswers({ occasionSummary: e.target.value })}
          />
          <label className="block text-xs font-medium text-neutral-400">
            Occasion type
            <select
              className="mt-2 w-full rounded-xl border border-neutral-700 bg-neutral-900/80 px-4 py-3 text-neutral-100"
              value={occasionType}
              onChange={(e) =>
                setOccasionType(e.target.value as typeof occasionType)
              }
            >
              {OCCASIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button
              disabled={!answers.occasionSummary.trim()}
              onClick={() => setStep(2)}
            >
              Continue
            </Button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="mt-8 space-y-4">
          <Textarea
            placeholder="A story, a laugh, a quiet moment you will never forget…"
            value={answers.favoriteMoments}
            onChange={(e) =>
              patchAnswers({ favoriteMoments: e.target.value })
            }
          />
          <div className="flex justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              disabled={!answers.favoriteMoments.trim()}
              onClick={() => setStep(3)}
            >
              Continue
            </Button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="mt-8 space-y-4">
          <Textarea
            placeholder="What do you want them to feel when they see this?"
            value={answers.message}
            onChange={(e) => patchAnswers({ message: e.target.value })}
          />
          <div className="flex justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              disabled={!answers.message.trim()}
              onClick={() => setStep(4)}
            >
              Continue
            </Button>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 text-sm text-neutral-300">
            <p>
              <span className="text-neutral-500">Honoree: </span>
              {answers.honoreeName}
            </p>
            <p className="mt-2">
              <span className="text-neutral-500">Occasion: </span>
              {OCCASIONS.find((o) => o.value === occasionType)?.label}
            </p>
            <p className="mt-2 line-clamp-4">
              <span className="text-neutral-500">Memory: </span>
              {answers.favoriteMoments}
            </p>
            <p className="mt-2 line-clamp-4">
              <span className="text-neutral-500">Message: </span>
              {answers.message}
            </p>
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium text-neutral-400">
              Hero image URL (optional, must be https)
            </label>
            <Input
              type="url"
              placeholder="https://…"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
            />
          </div>
          {error ? (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(3)} disabled={loading}>
              Back
            </Button>
            <Button onClick={() => void submit()} disabled={loading}>
              {loading ? "Generating…" : "Create celebration"}
            </Button>
          </div>
          <p className="text-xs text-neutral-500">
            We will draft your scenes and mark the project as ready. Publish
            from the dashboard when you want the public link to go live.
          </p>
        </div>
      ) : null}
    </main>
  );
}
