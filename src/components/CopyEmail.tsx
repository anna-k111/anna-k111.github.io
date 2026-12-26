"use client";

import { useState } from "react";

/** Shows the email address as text with a button that copies it. Takes its font and size from around it. */
export default function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span data-unfold="text" className="text-ink select-all">{email}</span>
      <button
        type="button"
        data-unfold="fade"
        onClick={copy}
        className="rounded-md border border-line px-[0.9em] py-[0.35em] text-[0.75em] text-bright hover:border-bright"
      >
        {status === "copied" ? "Copied" : status === "failed" ? "Select and copy" : "Copy"}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "copied" ? "Email address copied" : ""}
      </span>
    </div>
  );
}
