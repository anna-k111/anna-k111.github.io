"use client";

import { useEffect } from "react";
import GlitterWrap from "./GlitterWrap";
import { HOME_EXIT_MS, useHomeExit } from "./HomeExit";

const TEXT = "Hi! I'm Anna Kotenko.";
const chars = TEXT.split("");

/** Landing page greeting. It fades in on load and blows away when leaving through the menu. */
export default function ScrollIntro() {
  const { leaving, reset } = useHomeExit();

  // Once the next page has replaced this one, make the greeting ready for a return visit.
  useEffect(() => reset, [reset]);

  return (
    <main className="relative h-dvh overflow-hidden bg-page">
      {/* Animated starfield background */}
      <div className="absolute inset-0">
        <GlitterWrap />
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-[min(3.75rem,8vw)] tracking-[0.06em] whitespace-nowrap text-bright">
          <span className="sr-only">{TEXT}</span>
          <span aria-hidden="true">
            {chars.map((char, i) => {
              const offset = i - chars.length / 2;
              return (
                // The outer span blows away; the inner one fades in.
                <span
                  key={i}
                  className="inline-block whitespace-pre"
                  style={
                    leaving
                      ? {
                          transition: `transform ${HOME_EXIT_MS}ms ease, opacity ${HOME_EXIT_MS}ms ease`,
                          transform: `translate(${offset * 10}px, ${offset * -20}px) rotate(${offset * 10}deg)`,
                          opacity: 0,
                        }
                      : undefined
                  }
                >
                  <span className="greeting-char inline-block" style={{ animationDelay: `${i * 0.05}s` }}>
                    {char}
                  </span>
                </span>
              );
            })}
          </span>
        </h1>
      </div>
    </main>
  );
}
