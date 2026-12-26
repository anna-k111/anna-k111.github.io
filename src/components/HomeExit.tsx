"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

/** Leaving Home: the greeting fades out and the glitter speeds up into a tunnel of stars. */
export const TUNNEL = {
  duration: 1800, // the whole animation, before the next page opens, in milliseconds
  greetingFade: 400, // how long the greeting takes to fade out, in milliseconds
  endFade: 400, // how long the stars take to fade to black at the end, in milliseconds
  // What the glitter builds up to. Its normal settings are at the bottom of GlitterWrap.tsx.
  speed: 30, // normally 2
  trailAmount: 93, // how long the trails last, up to 98. Normally 14
  starSize: 45, // normally 20
  focalDepth: 20, // higher pushes the stars outwards and opens up the middle. Normally 13
};

type HomeExit = {
  /** True while the animation is playing. */
  leaving: boolean;
  /** Play the animation, then open `href`. */
  leaveHome: (href: string) => void;
  /** Cancel a pending exit and restore the greeting. */
  reset: () => void;
};

const HomeExitContext = createContext<HomeExit | null>(null);

/** Lets the header's menu trigger the animation that lives on the landing page. */
export function HomeExitProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const destination = useRef("/");

  const leaveHome = useCallback(
    (href: string) => {
      // A second click during the animation only changes where we end up.
      destination.current = href;
      if (timer.current !== undefined) return;
      setLeaving(true);
      timer.current = setTimeout(() => router.push(destination.current), TUNNEL.duration);
    },
    [router],
  );

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = undefined;
    setLeaving(false);
  }, []);

  const value = useMemo(() => ({ leaving, leaveHome, reset }), [leaving, leaveHome, reset]);
  return <HomeExitContext value={value}>{children}</HomeExitContext>;
}

export function useHomeExit(): HomeExit {
  const value = useContext(HomeExitContext);
  if (!value) throw new Error("useHomeExit must be used inside HomeExitProvider");
  return value;
}
