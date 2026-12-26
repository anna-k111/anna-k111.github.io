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
- `src/content/`: text and data I edit. `site.ts` (contact details), `timeline.ts` (Contact page timeline), `nav.ts` (menu), `projects.ts` (project list), `photos.ts` (photo order, collage positions, alt text).
- `src/app/`: pages. Colors and fonts are set in `globals.css`.
- `src/components/`: shared pieces.
  - `SiteHeader`: logo and menu on every page, plus the full-screen phone menu.
  - `ScrollIntro`, `HomeExit`: the landing greeting, and the star tunnel when leaving Home through the menu.
  - `PageShell`: page column. With `fullWidth`, children apply `columnClass` themselves.
  - `PhotoCollage`, `PhotoZoom`: the photography page's opening animation and collage, and the full-screen zoom. Timings are at the top of each file.
  - `Timeline`: the Contact page timeline, animated with `gsap`. Sizes, zoom and timings are at the top of the file. The contact details are passed in as `children`.
  - `ProjectsIntro`, `ProjectSection`: the Projects page heading with its zoom into the first project, and one project. Zoom and unfolding settings are at the top of `ProjectsIntro.tsx`.
  - `Placeholder`: dashed box marking missing content.
- To add a project: import its image and add an entry in `projects.ts` and create `src/app/projects/<slug>/page.tsx`.
- To add a photo: make `<name>.webp` (1100px wide) and `<name>-large.webp` (2800px on the longest side) in `public/photography/` without metadata, then add it to `photos.ts`. Originals stay in `photo-originals/`, which Git ignores because they contain GPS locations. Never commit them.

## Tech notes
- Next.js 16 (App Router), React 19, Tailwind 4. Read `AGENTS.md` before writing Next.js code.
- The site is a static export, so nothing can depend on a server at runtime. Images are not optimized: resize them before adding them to `public/`.
- Pushing to `main` deploys the live site through `.github/workflows/deploy.yml`.

## Design decisions I've made
- Dark background on every page. It is black for now; deep navy is the alternative.
- Menu links and "View Case Study" buttons: gray mono uppercase that turns white on hover.
- Leaving Home through the menu: the greeting fades out and the glitter speeds up into a tunnel of stars, then fades to black as the next page opens. It lasts 1.8 seconds and only plays when leaving Home. Settings are in `TUNNEL` in `HomeExit.tsx`.
- Phone menu: stacked links with lines between them, and glitter only at the left and right edges. It fades in, then the links ripple in from top to bottom. Closing is a plain fade. Timings are the `--menu-*` settings in `globals.css`.
- Projects page: numbered sections with faint full-width lines between them. The image goes on the right, or between the description and button on phones, with square corners. On laptops (1024px and up) the heading is large and at the left; scrolling shrinks and fades it while the first project grows to fill the screen, on plain black. Faint gray lines above and below the first project move apart as it grows. Later projects each fill a screen.
- The Projects page unfolds every time it opens: text slides up, the gray lines draw across and the plot opens downwards. Any scroll, click or key skips it.
- Photography page: photos print out in a central stack, all cropped to one 3:4 size, then glide into my collage and uncrop. It plays every time the page opens, and any click, scroll or key skips it. One column on phones, with the three McGill photos side by side. They print separately but open as one block (`parts` in `photos.ts`). On touch screens, a zoomed photo has arrows to the previous and next one. On laptops and tablets, scrolling zooms the whole collage in while moving down, is largest on the McGill photos, then zooms out while moving down to the bottom (`SCROLL_ZOOM` in `PhotoCollage.tsx`). No captions.
- Contact page: contact details first, then my timeline. On laptops (1024px and up) both share one screen: scrolling first enlarges the timeline while my details shrink towards the top left, then slides the timeline sideways. On phones or without motion it runs up and down, with no zoom. When the page opens, my details fold out like the Projects heading and then the timeline draws; any scroll, click or key skips it. White on black, no accent color. No resume download and no heavy technical detail, because the site is public.

## Conventions and how to work with me
- When making a decision, ask me first instead of making assumptions, especially about design.
- Claude builds the scaffold. I input the text about my projects, my resume, etc.
- Where my text is needed, leave a clearly marked placeholder instead of drafting it.

## Current status (last updated 2026-12-25)
Update this section at the end of a session. Check `git status` and `git log` too, since they may be newer.

**Branch:** `contact`, brought up to date with `photography`, so it holds everything. `landing-menu`, `projects` and `photography` are older points of the same work. None of them are merged into `main` yet.

**Done:** landing page, header and phone menu, dark theme, Projects page layout with the Genomic PCA section, photography page, Contact page, Projects page zoom layout.

**Unfinished**
- Genomic PCA case study page: placeholder only. An older version is in Git history: `git show 28e6262:src/app/work/genomic-pca/page.tsx`.

**Waiting on me**
- Alt text for the Genomic PCA plot in `projects.ts`.
- A larger Genomic PCA plot (about 2000px wide), saved over `public/genomic_pca.png`.
- Alt text for the photos in `photos.ts`.
