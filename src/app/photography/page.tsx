import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import Placeholder from "@/components/Placeholder";

export const metadata: Metadata = { title: "Photography" };

export default function PhotographyPage() {
  return (
    <PageShell>
      <h1 className="font-display text-4xl tracking-[0.06em] text-bright">Photography</h1>
      {/* TODO: replace with the photography gallery */}
      <Placeholder label="Photography content" className="mt-10 min-h-96" />
    </PageShell>
  );
}
