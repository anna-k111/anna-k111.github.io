import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import Placeholder from "@/components/Placeholder";

export const metadata: Metadata = { title: "Genomic PCA" };

export default function GenomicPcaPage() {
  return (
    <PageShell>
      <h1 className="font-display text-4xl tracking-[0.06em] text-bright">Genomic PCA</h1>
      {/* TODO: replace with the case study */}
      <Placeholder label="Case study content" className="mt-10 min-h-96" />
    </PageShell>
  );
}
