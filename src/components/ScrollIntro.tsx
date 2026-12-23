"use client";

import GlitterWrap from "./GlitterWrap";
import { useRouter } from "next/navigation";
import { CSSProperties, useEffect, useRef, useState } from "react";

const DESTINATION = "/work/";
const TEXT = "Hi! I'm Anna Kotenko.";
const chars = TEXT.split("");
// Time for all chars to finish fading in, plus a small buffer
const FADEIN_DURATION = (chars.length * 0.05 + 0.8) * 1000 + 150;
const BLOWAWAY_DURATION = 1200;

type Phase = "fadein" | "idle" | "blowaway";

export default function ScrollIntro() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("fadein");
  const navigating = useRef(false);

  useEffect(() => {
    router.prefetch(DESTINATION);
  }, [router]);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) {
      setPhase("idle");
      return;
    }
    const t = setTimeout(() => setPhase("idle"), FADEIN_DURATION);
    return () => clearTimeout(t);
  }, []);

  const handleEnter = () => {
    if (phase !== "idle" || navigating.current) return;
    navigating.current = true;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) {
      router.push(DESTINATION);
      return;
    }
    setPhase("blowaway");
    setTimeout(() => router.push(DESTINATION), BLOWAWAY_DURATION);
  };

  return (
    <main className="relative h-dvh overflow-hidden bg-[#0a0a0a]">
      {/* Animated starfield background */}
      <div className="absolute inset-0">
        <GlitterWrap />
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-4xl tracking-[0.06em] sm:text-6xl">
          {chars.map((char, i) => {
            const iVal = i - chars.length / 2;
            let style: CSSProperties = { display: "inline-block", whiteSpace: "pre" };

            if (phase === "fadein") {
              style = {
                ...style,
                animation: "shadowFirst 0.8s forwards",
                animationDelay: `${i * 0.05}s`,
                opacity: 0,
              };
            } else if (phase === "idle") {
              style = { ...style, color: "#fff" };
            } else {
              // blowaway
              style = {
                ...style,
                color: "#fff",
                transition: "transform 1s ease, opacity 1s ease",
                transform: `translateX(${iVal * 10}px) translateY(${iVal * -20}px) rotate(${iVal * 10}deg)`,
                opacity: 0,
              };
            }

            return (
              <span key={i} style={style}>
                {char}
              </span>
            );
          })}
        </h1>

        <button
          onClick={handleEnter}
          disabled={phase === "blowaway"}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-xs tracking-[0.3em] text-muted uppercase hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white transition-opacity duration-500"
          style={{
            opacity: phase === "fadein" ? 0 : 1,
            pointerEvents: phase === "fadein" ? "none" : "auto",
          }}
        >
          Click to enter
        </button>
      </div>
    </main>
  );
}
