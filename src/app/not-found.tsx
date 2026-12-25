import Link from "next/link";
import PageShell from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <h1 className="font-display text-4xl tracking-[0.06em] text-bright">Page not found</h1>
      <p className="mt-4 text-muted">
        This page doesn&rsquo;t exist.{" "}
        <Link href="/projects/" className="text-bright underline underline-offset-4">
          See my projects
        </Link>
        .
      </p>
    </PageShell>
  );
}
