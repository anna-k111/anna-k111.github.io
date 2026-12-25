import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { columnClass } from "./PageShell";
import Placeholder from "./Placeholder";

const imageBoxClass = "aspect-[16/10] w-full rounded-3xl!";

/**
 * One project on /projects/. Phones stack text, image and button;
 * wider screens put the image to the right of the text and button.
 */
export default function ProjectSection({ project, number }: { project: Project; number: number }) {
  return (
    <section aria-labelledby={project.slug} className="border-t border-line last:border-b">
      <div
        className={`${columnClass} grid gap-y-8 py-14 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-16 md:py-20`}
      >
        <div>
          <p className="font-mono text-sm text-muted">{String(number).padStart(2, "0")}</p>
          <h2 id={project.slug} className="mt-3 font-display text-3xl tracking-[0.06em] text-bright">
            {project.title}
          </h2>
          {project.description ? (
            <p className="mt-4 leading-relaxed text-ink">{project.description}</p>
          ) : (
            <Placeholder label="Short project description placeholder" className="mt-4 min-h-28" />
          )}
        </div>

        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          {project.image ? (
            <div className={`relative overflow-hidden ${imageBoxClass}`}>
              <Image src={project.image.src} alt={project.image.alt} fill className="object-contain" />
            </div>
          ) : (
            <Placeholder label="Plot placeholder" className={imageBoxClass} />
          )}
        </div>

        <Link
          href={`/projects/${project.slug}/`}
          className="group inline-flex items-center gap-3 justify-self-start self-start py-2 font-mono text-xs tracking-[0.3em] text-menu uppercase transition-colors hover:text-bright focus-visible:text-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright"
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
    </section>
  );
}
