import type { Metadata } from "next";
import CopyEmail from "@/components/CopyEmail";
import PageShell from "@/components/PageShell";
import Placeholder from "@/components/Placeholder";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact" };

const buttonClass =
  "inline-flex items-center rounded-md border px-5 py-2 font-mono text-xs tracking-[0.12em] uppercase";

export default function ContactPage() {
  return (
    <PageShell>
      <div className="max-w-2xl">
        <h1 className="font-display text-5xl tracking-[0.04em] text-bright">{site.name}</h1>

        <div className="mt-10 flex flex-col gap-10">
          <section>
            <h2 className="font-mono text-xs tracking-[0.12em] uppercase text-muted">Experience</h2>

            <article className="mt-4">
              <h3 className="text-bright">Data Science Co-op</h3>
               <p className="font-mono text-xs text-muted">Aviva Canada - Commercial Auto Pricing & Modelling Team · 09 2026 - 12 2026</p>
               <ul className="mt-2 list-disc pl-5">
                 <li>Your bullet here</li>
               </ul>
            </article>
          </section>
        </div>

        <div className="mt-10 flex flex-col gap-10">
          <section>
            <h2 className="font-mono text-xs tracking-[0.12em] uppercase text-muted">Experience</h2>

            <article className="mt-4">
              <h3 className="text-bright">Role title</h3>
               <p className="font-mono text-xs text-muted">Organization · Dates</p>
               <ul className="mt-2 list-disc pl-5">
                 <li>Your bullet here</li>
               </ul>
            </article>
          </section>
        </div>

        <section aria-label="Contact details" className="mt-12 flex flex-col gap-5 border-t border-line pt-8">
          <CopyEmail email={site.email} />

          <ul className="flex flex-wrap gap-6 font-mono text-sm">
            <li>
              <a href={site.github} target="_blank" rel="noopener noreferrer" className="text-bright underline underline-offset-4">
                GitHub
              </a>
            </li>
            <li>
              {site.linkedin ? (
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="text-bright underline underline-offset-4">
                  LinkedIn
                </a>
              ) : (
                <span className="text-muted" title="LinkedIn URL not added yet">
                  LinkedIn (link coming soon)
                </span>
              )}
            </li>
          </ul>

          <div className="flex flex-wrap gap-4">
            {site.resumePdf ? (
              <a href={site.resumePdf} download className={`${buttonClass} border-bright text-bright hover:bg-bright hover:text-page`}>
                Download Resume
              </a>
            ) : (
              <button type="button" disabled className={`${buttonClass} cursor-not-allowed border-line text-muted`}>
                Download Resume (coming soon)
              </button>
            )}
            <a href={`mailto:${site.email}`} className={`${buttonClass} border-bright text-bright hover:bg-bright hover:text-page`}>
              Email
            </a>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
