import type { Metadata } from "next";
import PageShell, { columnClass } from "@/components/PageShell";
import ProjectSection from "@/components/ProjectSection";
import ProjectsIntro from "@/components/ProjectsIntro";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  const [first, ...others] = projects;

  const heading = (
    <div className={`${columnClass} pb-16 sideways:p-0`}>
      <h1 className="font-display text-6xl leading-none tracking-[0.06em] text-bright sm:text-8xl sideways:text-[clamp(3.5rem,min(6.7vw,11vh),8rem)]">
        Projects
      </h1>
      <p className="mt-6 max-w-[28em] text-lg leading-relaxed text-ink sm:text-xl sideways:mt-[1.2em] sideways:text-[clamp(1.1rem,2.6vh,1.6rem)] sideways:leading-normal">
        I consider learning to be one of my hobbies so I pick up side projects when I have time. Keep scrolling to
        see what I&rsquo;ve worked on!
      </p>
    </div>
  );

  return (
    <PageShell fullWidth>
      {/* On wide screens each project fills the window, so they take back the space PageShell leaves around them. */}
      <div className="sideways:-mt-32 sideways:-mb-24">
        <ProjectsIntro heading={heading}>
          <ProjectSection project={first} number={1} />
        </ProjectsIntro>
        {others.map((project, i) => (
          <ProjectSection key={project.slug} project={project} number={i + 2} />
        ))}
      </div>
    </PageShell>
  );
}
