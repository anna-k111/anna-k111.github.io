import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import PhotoCollage from "@/components/PhotoCollage";

export const metadata: Metadata = { title: "Photography" };

export default function PhotographyPage() {
  return (
    <PageShell fullWidth>
      <PhotoCollage title="Photography" />
    </PageShell>
  );
}
