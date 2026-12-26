"use client";

import { useEffect, useState } from "react";
import GlitterWrap, { GLITTER } from "./GlitterWrap";
import { TUNNEL, useHomeExit } from "./HomeExit";

const TEXT = "Hi! I'm Anna Kotenko.";
const chars = TEXT.split("");

/** The glitter's settings at `progress` (0 to 1) of the way through the tunnel. */
function tunnelAt(progress: number) {
  const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
  const rush = progress * progress; // Starts gently, then keeps accelerating.
  return {
    streaks: true,
    speed: mix(GLITTER.speed, TUNNEL.speed, rush),
    starSize: mix(GLITTER.starSize, TUNNEL.starSize, rush),
    trailAmount: mix(GLITTER.trailAmount, TUNNEL.trailAmount, Math.sqrt(progress)), // Early, so streaks show at once.
    focalDepth: mix(GLITTER.focalDepth, TUNNEL.focalDepth, progress), // Slow and even.
  };
}

/** The starfield. While `leaving`, it speeds up into a tunnel and then fades to black. */
function Stars({ leaving }: { leaving: boolean }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!leaving) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const next = Math.min(1, Math.max(0, now - start) / TUNNEL.duration);
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [leaving]);

  return (
    <div
      className="absolute inset-0"
      style={
        leaving
          ? { opacity: 0, transition: `opacity ${TUNNEL.endFade}ms ease-in ${TUNNEL.duration - TUNNEL.endFade}ms` }
          : undefined
      }
    >
      <GlitterWrap {...(leaving ? tunnelAt(progress) : {})} />
    </div>
  );
}

/** Landing page greeting. It fades in on load. Leaving through the menu flies through the stars. */
export default function ScrollIntro() {
  const { leaving, reset } = useHomeExit();

  // Once the next page has replaced this one, make the greeting ready for a return visit.
  useEffect(() => reset, [reset]);

  return (
    <main className="relative h-dvh overflow-hidden bg-page">
      <Stars leaving={leaving} />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        <h1
          className="font-display text-[min(3.75rem,8vw)] tracking-[0.06em] whitespace-nowrap text-bright"
          style={leaving ? { opacity: 0, transition: `opacity ${TUNNEL.greetingFade}ms ease` } : undefined}
        >
          <span className="sr-only">{TEXT}</span>
          <span aria-hidden="true">
            {chars.map((char, i) => (
              <span
                key={i}
                className="greeting-char inline-block whitespace-pre"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                {char}
              </span>
            ))}
          </span>
        </h1>
      </div>
    </main>
  );
}
