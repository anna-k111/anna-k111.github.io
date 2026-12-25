import type { ReactNode } from "react";

/** Main content column. The top padding leaves room for the fixed header. */
export default function PageShell({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-5xl px-6 pt-32 pb-24 md:px-10">{children}</main>;
}
