import type { Metadata } from "next";
import PageShell, { columnClass } from "@/components/PageShell";
import ProjectSection from "@/components/ProjectSection";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <PageShell fullWidth>
      <div className={`${columnClass} pb-16`}>
        <h1 className="font-display text-5xl tracking-[0.06em] text-bright sm:text-7xl">Projects</h1>
        <p className="mt-6 max-w-md leading-relaxed text-ink">
          I consider learning to be one of my hobbies so I pick up side projects when I have time. Keep scrolling to
          see what I&rsquo;ve worked on!
        </p>
      </div>
      <div>
        {projects.map((project, i) => (
          <ProjectSection key={project.slug} project={project} number={i + 1} />
        ))}
      </div>
    </PageShell>
  );
}
