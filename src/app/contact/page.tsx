import type { Metadata } from "next";
import CopyEmail from "@/components/CopyEmail";
import PageShell from "@/components/PageShell";
import Timeline from "@/components/Timeline";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact" };

const linkClass = "text-bright underline underline-offset-[0.3em] hover:text-muted";

export default function ContactPage() {
  return (
    <PageShell fullWidth>
      {/* On wide screens the timeline fills the window, so it takes back the space PageShell leaves around it. */}
      <div className="sideways:-mt-32 sideways:-mb-24">
        <Timeline>
          {/* Pieces marked `data-unfold` fold out one after another when the page opens (see Timeline.tsx). */}
          <h1 data-unfold="text" className="font-display text-[min(3.25rem,11vw)] leading-none tracking-[0.04em] text-bright sm:text-7xl sideways:text-[clamp(3.5rem,min(6.7vw,11vh),8rem)]">
            {site.name}
          </h1>

          <section
            aria-label="Contact details"
            className="mt-8 flex flex-col gap-5 font-mono text-base sm:text-xl sideways:mt-[1.2em] sideways:gap-[0.9em] sideways:text-[clamp(1.1rem,2.6vh,1.6rem)]"
          >
            <CopyEmail email={site.email} />

            <ul className="flex flex-wrap gap-x-[2em] gap-y-3">
              <li data-unfold="fade">
                <a href={site.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  GitHub
                </a>
              </li>
              <li data-unfold="fade">
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  LinkedIn
                </a>
              </li>
              <li data-unfold="fade">
                {/* Opens a new message in the visitor's default mail app. */}
                <a href={`mailto:${site.email}`} className={linkClass}>
                  Email
                </a>
              </li>
            </ul>
          </section>
        </Timeline>
      </div>
    </PageShell>
  );
}
