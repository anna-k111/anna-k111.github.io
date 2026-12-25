/**
 * One entry per project card on /projects/.
 * The slug is the URL: /projects/<slug>/, so each entry also needs a page at
 * src/app/projects/<slug>/page.tsx.
 */
export type Project = {
  slug: string;
  title: string;
  blurb: string;
};

// TODO: add your projects here. The page shows a placeholder while this is empty.
export const projects: Project[] = [];
