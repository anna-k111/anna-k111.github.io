"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

/** How long the greeting takes to blow away before the next page opens. */
export const HOME_EXIT_MS = 600;

type HomeExit = {
  /** True while the greeting is blowing away. */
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
      timer.current = setTimeout(() => router.push(destination.current), HOME_EXIT_MS);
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
