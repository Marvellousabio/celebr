"use client";

import type { SceneRow } from "@/types/database";
import { AnimatePresence, motion } from "framer-motion";
import { Howl } from "howler";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  scenes: SceneRow[];
  honoreeName: string;
  title: string;
  tvMode?: boolean;
  publicSlug: string;
};

export function CelebrationPlayer({
  scenes,
  honoreeName,
  title,
  tvMode = false,
  publicSlug,
}: Props) {
  const ordered = [...scenes].sort((a, b) => a.scene_index - b.scene_index);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showReplay, setShowReplay] = useState(false);
  const howlRef = useRef<Howl | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fullPlaythroughs = useRef(0);

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  const stopVoice = () => {
    howlRef.current?.stop();
    howlRef.current?.unload();
    howlRef.current = null;
  };

  const scene = ordered[index];
  const maxLoops = 3;

  const scheduleNext = useCallback(() => {
    clearTimer();
    if (!scene || paused) return;
    const ms = Math.max(3, scene.duration_seconds) * 1000;
    timerRef.current = setTimeout(() => {
      setIndex((i) => {
        if (i >= ordered.length - 1) {
          fullPlaythroughs.current += 1;
          if (tvMode && fullPlaythroughs.current >= maxLoops) {
            setShowReplay(true);
          }
          return 0;
        }
        return i + 1;
      });
    }, ms);
  }, [scene, paused, ordered.length, tvMode]);

  useEffect(() => {
    stopVoice();
    if (!scene) return;

    if (scene.voiceover_audio_url) {
      const h = new Howl({
        src: [scene.voiceover_audio_url],
        html5: true,
      });
      howlRef.current = h;
      if (!paused) h.play();
    }

    scheduleNext();
    return () => {
      clearTimer();
      stopVoice();
    };
  }, [scene, paused, scheduleNext]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!tvMode) return;
      if (e.code === "Space") {
        e.preventDefault();
        setPaused((p) => !p);
      }
      if (e.code === "ArrowRight") {
        e.preventDefault();
        setIndex((i) => Math.min(ordered.length - 1, i + 1));
      }
      if (e.code === "ArrowLeft") {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tvMode, ordered.length]);

  useEffect(() => {
    if (!tvMode) return;
    const el = document.documentElement;
    const tryFs = () => {
      if (!document.fullscreenElement) {
        void el.requestFullscreen?.();
      }
    };
    const t = window.setTimeout(tryFs, 400);
    return () => clearTimeout(t);
  }, [tvMode]);

  if (!scene) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-neutral-400">
        No scenes yet.
      </div>
    );
  }

  const copySize = tvMode ? "text-4xl md:text-6xl" : "text-3xl md:text-5xl";
  const subSize = tvMode ? "text-xl md:text-2xl" : "text-lg md:text-xl";

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col overflow-hidden bg-black ${
        tvMode && !showReplay ? "cursor-none" : ""
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(251,191,36,0.12),transparent_50%),radial-gradient(circle_at_80%_30%,rgba(250,204,21,0.08),transparent_45%),linear-gradient(to_bottom,#050505,#0a0a0a)]" />
      {scene.background_image_url ? (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-screen"
          style={{ backgroundImage: `url(${scene.background_image_url})` }}
        />
      ) : null}

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p
          className={`mb-4 font-medium uppercase tracking-[0.35em] text-amber-400/90 ${tvMode ? "text-sm md:text-base" : "text-xs"}`}
        >
          Celebr8 · {title}
        </p>
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl"
          >
            <h1
              className={`font-semibold leading-tight text-white ${copySize}`}
            >
              {scene.ai_copy ?? scene.voiceover_text ?? "Celebration"}
            </h1>
            <p className={`mt-6 text-neutral-300 ${subSize}`}>
              Honoring <span className="text-amber-200">{honoreeName}</span>
            </p>
          </motion.div>
        </AnimatePresence>

        {!tvMode ? (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-neutral-200 hover:bg-white/10"
            >
              {paused ? "Play" : "Pause"}
            </button>
            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i <= 0 ? ordered.length - 1 : i - 1))
              }
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-neutral-200 hover:bg-white/10"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i >= ordered.length - 1 ? 0 : i + 1))
              }
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-neutral-200 hover:bg-white/10"
            >
              Next
            </button>
          </div>
        ) : null}

        <div
          className={`mt-10 flex items-center gap-2 text-neutral-500 ${tvMode ? "text-lg" : "text-xs"}`}
        >
          {ordered.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-amber-400" : "w-2 bg-white/20"}`}
            />
          ))}
        </div>
      </div>

      {tvMode ? (
        <div className="pointer-events-none absolute bottom-4 right-4 rounded-lg bg-black/50 px-3 py-2 text-[10px] text-neutral-400">
          {publicSlug} · Space pause · arrows
        </div>
      ) : null}

      {showReplay && tvMode ? (
        <div className="pointer-events-auto absolute inset-0 z-20 flex cursor-auto items-center justify-center bg-black/85 backdrop-blur-sm">
          <div className="text-center">
            <p className="text-2xl text-white">Replay this celebration?</p>
            <button
              type="button"
              className="mt-6 rounded-xl bg-amber-500 px-8 py-3 font-semibold text-neutral-950"
              onClick={() => {
                setShowReplay(false);
                fullPlaythroughs.current = 0;
                setIndex(0);
              }}
            >
              Replay
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
