import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/content/projects";
import { columnClass } from "./PageShell";
import Placeholder from "./Placeholder";

/**
 * One project on /projects/. Phones stack text, image and button;
 * wider screens put the image to the right of the text and button. On laptops each project fills
 * the window. ProjectsIntro draws the lines around the first project, and measures the elements marked `data-part`.
 */
export default function ProjectSection({ project, number }: { project: Project; number: number }) {
  return (
    <section aria-labelledby={project.slug} className={number === 1 ? "" : "border-b border-line"}>
      <div
        className={`${columnClass} grid gap-y-8 py-14 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-16 md:py-20 sideways:h-screen sideways:max-w-none sideways:grid-cols-[4fr_5fr] sideways:grid-rows-[1fr_auto_auto_1fr] sideways:gap-x-[5vw] sideways:gap-y-0 sideways:px-[5.5vw] sideways:pt-20 sideways:pb-8`}
      >
        <div data-part="left" className="sideways:row-start-2">
          <p className="font-mono text-sm text-muted sideways:text-[clamp(0.9rem,1vw,1.25rem)]">{String(number).padStart(2, "0")}</p>
          <h2 id={project.slug} className="mt-3 font-display text-3xl tracking-[0.06em] text-bright sideways:text-[clamp(2.25rem,min(4vw,8vh),5rem)] sideways:leading-tight">
            {project.title}
          </h2>
          {project.description ? (
            <p className="mt-4 max-w-[34em] leading-relaxed text-ink sideways:text-[clamp(1rem,min(1.3vw,2.5vh),1.6rem)]">{project.description}</p>
          ) : (
            <Placeholder label="Short project description placeholder" className="mt-4 min-h-28" />
          )}
        </div>

        <div data-part="right" className="md:col-start-2 md:row-span-2 md:row-start-1 sideways:row-span-4 sideways:self-center">
          {project.image ? (
            // As wide as the column, unless that would be too tall for the window.
            <Image
              src={project.image.src}
              alt={project.image.alt}
              className="ml-auto h-auto w-full sideways:max-w-[calc((100vh-9rem)*var(--shape))]"
              style={{ "--shape": project.image.src.width / project.image.src.height } as CSSProperties}
            />
          ) : (
            <Placeholder label="Plot placeholder" className="aspect-[16/10] w-full rounded-none!" />
          )}
        </div>

        <div data-part="left" className="justify-self-start self-start sideways:row-start-3 sideways:mt-[4vh]">
          <Link
            href={`/projects/${project.slug}/`}
            className="group inline-flex items-center gap-3 py-2 font-mono text-xs sideways:text-[clamp(0.75rem,0.9vw,1.1rem)] tracking-[0.3em] text-menu uppercase transition-colors hover:text-bright focus-visible:text-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright"
          >
            <span>
              View Case Study<span className="sr-only">: {project.title}</span>
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-3 w-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1.5"
            >
              <path d="M0 6h18M13 1l5 5-5 5" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
