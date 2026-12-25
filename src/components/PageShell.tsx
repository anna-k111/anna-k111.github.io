import type { ReactNode } from "react";

/** Width and side padding of the main content column. */
export const columnClass = "mx-auto w-full max-w-5xl px-6 md:px-10";

type PageShellProps = {
  children: ReactNode;
  /** Let children span the whole screen. They then apply `columnClass` themselves. */
  fullWidth?: boolean;
};

/** Main content area. The top padding leaves room for the fixed header. */
export default function PageShell({ children, fullWidth = false }: PageShellProps) {
  return <main className={`pt-32 pb-24 ${fullWidth ? "" : columnClass}`}>{children}</main>;
}
