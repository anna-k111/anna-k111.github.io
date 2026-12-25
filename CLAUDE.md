# CLAUDE.md

## Project
Personal portfolio website hosted on GitHub Pages, showcasing my projects and hobbies.

## Commands
- `npm install`: install dependencies
- `npm run dev`: local preview
- `npm run build`: production build
- `npm run lint`: check code with ESLint
- No test script yet
- Lint has one known warning, an unused eslint-disable in `GlitterWrap.tsx` (third-party code).
- Only one dev server can run per project. If port 3000 is taken, it is probably mine: ask before stopping it.

## Structure
Important things are under `src/`, where components, app and content live.
- `src/content/`: text and data I edit. `site.ts` (contact details, resume), `nav.ts` (menu), `projects.ts` (project list), `photos.ts` (photo order, collage positions, alt text).
- `src/app/`: pages. Colors and fonts are set in `globals.css`.
- `src/components/`: shared pieces.
  - `SiteHeader`: logo and menu on every page, plus the full-screen phone menu.
  - `ScrollIntro`, `HomeExit`: the landing greeting, and its exit animation when leaving Home through the menu.
  - `PageShell`: page column. With `fullWidth`, children apply `columnClass` themselves.
  - `PhotoCollage`, `PhotoZoom`: the photography page's opening animation and collage, and the full-screen zoom. Timings are at the top of each file.
  - `Placeholder`: dashed box marking missing content.
- To add a project: add an entry to `projects.ts` and create `src/app/projects/<slug>/page.tsx`.
- To add a photo: make `<name>.webp` (1100px wide) and `<name>-large.webp` (2800px on the longest side) in `public/photography/` without metadata, then add it to `photos.ts`. Originals stay in `photo-originals/`, which Git ignores because they contain GPS locations. Never commit them.

## Tech notes
- Next.js 16 (App Router), React 19, Tailwind 4. Read `AGENTS.md` before writing Next.js code.
- The site is a static export, so nothing can depend on a server at runtime. Images are not optimized: resize them before adding them to `public/`.
- Pushing to `main` deploys the live site through `.github/workflows/deploy.yml`.

## Design decisions I've made
- Dark background on every page. It is black for now; deep navy is the alternative.
- Menu links and "View Case Study" buttons: gray mono uppercase that turns white on hover.
- The greeting exit animation lasts 0.6 seconds and only plays when leaving Home.
- Phone menu: stacked links with lines between them, and glitter only at the left and right edges. It fades in, then the links ripple in from top to bottom. Closing is a plain fade. Timings are the `--menu-*` settings in `globals.css`.
- Projects page: numbered sections with faint full-width lines between them. The image goes on the right, or between the description and button on phones.
- Photography page: photos print out in a central stack, all cropped to one 3:4 size, then glide into my collage and uncrop. It plays every time the page opens, and any click, scroll or key skips it. One column on phones, with the three McGill photos side by side. They print separately but open as one block (`parts` in `photos.ts`). On touch screens, a zoomed photo has arrows to the previous and next one. No captions.

## Conventions and how to work with me
- When making a decision, ask me first instead of making assumptions, especially about design.
- Claude builds the scaffold. I input the text about my projects, my resume, etc.
- Where my text is needed, leave a clearly marked placeholder instead of drafting it.

## Current status (last updated 2026-12-25)
Update this section at the end of a session. Check `git status` and `git log` too, since they may be newer.

**Branch:** `contact`, created from `photography`, which was created from `landing-menu`. None of them are merged into `main` yet.

**Done:** landing page, header and phone menu, dark theme, Projects page layout with the Genomic PCA section, photography page.

**Next:** Contact page. Ask me about the design first. `README.md` has a timeline link I saved.

**Unfinished**
- Genomic PCA case study page: placeholder only. An older version is in Git history: `git show 28e6262:src/app/work/genomic-pca/page.tsx`.
- Contact page: I am adding my resume content; some of it is still placeholder text.

**Waiting on me**
- Alt text for the Genomic PCA plot in `projects.ts`.
- Alt text for the photos in `photos.ts`.
- Resume PDF: do not commit `public/Anna_Kotenko_CV_121226.pdf`, because it shows my phone number. The Download Resume button needs a version without it, or `resumePdf` set to `""`, before merging into `main`.
