"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Laptop animation settings. Refresh the page after changing them. */
const ZOOM = {
  project: 0.9, // size of the first project when the page opens, compared to full screen
  heading: 0.6, // size of the heading and its text once they have shrunk, compared to before
  gap: 0.06, // space between the heading's text and the project when the page opens, in window heights
  distance: 0.8, // how much scrolling the zoom takes, in window heights
  hold: 0.4, // how much scrolling the full-screen project then stays for, in window heights
  fadeStart: 0.15, // when the heading starts to fade out: 0 is the start of the zoom, 1 is the end
  fadeEnd: 0.5, // when it is gone
  linePadding: 0.06, // space between the full-screen project and the lines around it, in window heights
};

/** How the page unfolds when it opens, in seconds. */
const UNFOLD = {
  step: 0.1, // delay between one piece and the next
  text: 0.7, // how long a piece of text takes to slide up
  line: 0.8, // how long a gray line takes to draw
  plot: 1, // how long the plot takes to unfold
};

/** The gray lines around the first project. On wide screens `animateZoom` places them. */
const lineClass = "h-px w-full sideways:absolute sideways:top-0 sideways:left-0";

/** Start anyway if the fonts are still loading after this many milliseconds. */
const MAX_FONT_WAIT = 2000;

/** Keep in step with the `sideways` variant in globals.css. */
const WIDE = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** The heading and first project stay in place while scrolling shrinks one and enlarges the other. */
function animateZoom(section: HTMLElement) {
  const find = gsap.utils.selector(section);
  const [stage] = find<HTMLElement>("[data-stage]");
  const [heading] = find<HTMLElement>("[data-heading]");
  const [project] = find<HTMLElement>("[data-project]");
  const parts = find<HTMLElement>("[data-part]");

  const [topLine, bottomLine] = find<HTMLElement>("[data-line]");

  // Top and bottom of the project's contents at full size.
  const top = () => Math.min(...parts.map((part) => part.offsetTop));
  const bottom = () => Math.max(...parts.map((part) => part.offsetTop + part.offsetHeight));

  /** How far down the project starts, so that its top edge sits just below the heading. */
  const startY = () =>
    heading.offsetTop + heading.offsetHeight + stage.clientHeight * ZOOM.gap - top() * ZOOM.project;

  // Space between the project and its lines: half of the gap at first, and never under the menu at the end.
  const startPadding = () => (stage.clientHeight * ZOOM.gap) / 2;
  const endPadding = () => {
    const menu = document.querySelector("header")?.offsetHeight ?? 0;
    return Math.max(0, Math.min(stage.clientHeight * ZOOM.linePadding, (top() - menu) / 2));
  };

  // The text grows from the left edge and the image from the right, so both stay in line with the sides.
  const origin = (_: number, part: HTMLElement) =>
    `${part.dataset.part === "right" ? "100%" : "0"} ${-part.offsetTop}px`;

  gsap
    .timeline({
      defaults: { ease: "none", duration: 1 },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${stage.clientHeight * ZOOM.distance}`,
        scrub: true,
        invalidateOnRefresh: true, // Measures again when the window changes size.
      },
    })
    .fromTo(project, { y: startY }, { y: 0 }, 0)
    .fromTo(parts, { scale: ZOOM.project, transformOrigin: origin }, { scale: 1, transformOrigin: origin }, 0)
    .fromTo(topLine, { y: () => top() * ZOOM.project - startPadding() }, { y: () => top() - endPadding() }, 0)
    .fromTo(bottomLine, { y: () => bottom() * ZOOM.project + startPadding() }, { y: () => bottom() + endPadding() }, 0)
    .to(heading, { scale: ZOOM.heading, transformOrigin: "0 0" }, 0)
    .to(heading, { opacity: 0, duration: ZOOM.fadeEnd - ZOOM.fadeStart }, ZOOM.fadeStart);
}

/**
 * Plays once when the page opens: text slides up line by line, the gray lines draw across and the plot
 * unfolds downwards. On phones, pieces further down wait until they are scrolled to.
 */
function unfold(section: HTMLElement) {
  const wide = window.matchMedia(WIDE).matches;
  const splits: SplitText[] = [];
  const waiting: gsap.core.Tween[] = [];
  const intro = gsap.timeline();
  let at = 0;
  let projectAt = 0;

  // None of these are elements that `animateZoom` moves, since the two would undo each other.
  const pieces = gsap.utils.toArray<HTMLElement>(
    "h1, p, h2, [data-line] > *, [data-part=right] > *, [data-part] > a",
    section,
  );
  pieces.forEach((piece) => {
    const line = piece.parentElement?.dataset.line;
    const isPlot = piece.parentElement?.dataset.part === "right";
    let tween: gsap.core.Tween;

    if (line) {
      tween = gsap.from(piece, { scaleX: 0, transformOrigin: "0 0", duration: UNFOLD.line, ease: "power2.inOut" });
    } else if (isPlot) {
      tween = gsap.fromTo(
        piece,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: UNFOLD.plot, ease: "power2.inOut", clearProps: "clipPath" },
      );
    } else if (piece.matches("a")) {
      tween = gsap.from(piece, { opacity: 0, y: 16, duration: UNFOLD.text, ease: "power3.out" });
    } else {
      const split = SplitText.create(piece, { type: "lines", mask: "lines", aria: "none" });
      splits.push(split);
      // Room for letters that reach below the line, such as the J in "Projects".
      gsap.set(split.masks, { paddingBottom: "0.25em", marginBottom: "-0.25em" });
      tween = gsap.from(split.lines, {
        yPercent: 130,
        duration: UNFOLD.text,
        ease: "power3.out",
        stagger: UNFOLD.step,
        onComplete: () => split.revert(), // Lets the text wrap normally again.
      });
    }

    if (wide || piece.getBoundingClientRect().top < window.innerHeight) {
      if (line === "top") projectAt = at + UNFOLD.step;
      // On wide screens the plot is beside the text, so they start together.
      intro.add(tween, wide && isPlot ? projectAt : at);
      if (!(wide && isPlot)) at += UNFOLD.step;
    } else {
      waiting.push(tween.pause());
      ScrollTrigger.create({
        trigger: piece,
        start: "clamp(top bottom-=60)",
        once: true,
        onEnter: () => tween.play(),
      });
    }
  });

  const skip = () => {
    intro.progress(1);
  };
  const onScroll = () => {
    if (window.scrollY > 10) skip();
  };
  // Lines of text are only right for the width they were made for.
  const width = window.innerWidth;
  const onResize = () => {
    if (window.innerWidth === width) return;
    skip();
    waiting.forEach((tween) => tween.progress(1));
  };

  const skippers = ["wheel", "touchmove", "pointerdown", "keydown"];
  skippers.forEach((type) => window.addEventListener(type, skip, { passive: true }));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  onScroll(); // The browser may have returned to a place further down.

  return () => {
    skippers.forEach((type) => window.removeEventListener(type, skip));
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    splits.forEach((split) => split.revert());
  };
}

/**
 * Top of the Projects page: the heading with the first project (`children`) below it. On wide screens
 * they share the window and scrolling enlarges the project until it fills it.
 */
export default function ProjectsIntro({ heading, children }: { heading: ReactNode; children: ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const media = gsap.matchMedia(section);
    let removed = false;

    // The heading can only be measured once the fonts are in.
    const timeout = new Promise((resolve) => setTimeout(resolve, MAX_FONT_WAIT));
    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (removed) return;
      media.add(WIDE, () => animateZoom(section));
      media.add(MOTION_OK, () => unfold(section));
      section.setAttribute("data-ready", ""); // Shows everything (see globals.css).
    });

    return () => {
      removed = true;
      media.revert();
    };
  }, []);

  return (
    <div
      ref={sectionRef}
      className="projects-intro sideways:h-(--scroll)"
      style={{ "--scroll": `${(1 + ZOOM.distance + ZOOM.hold) * 100}vh` } as CSSProperties}
    >
      <noscript>
        <style>
          {`.projects-intro { height: auto !important; }
            .projects-intro :is([data-stage], [data-heading], [data-project], [data-line]) { position: static !important; visibility: visible !important; }
            .projects-intro [data-stage] { height: auto !important; }
            .projects-intro [data-heading] { padding: 9rem 5.5vw 0; }`}
        </style>
      </noscript>

      <div data-stage className="sideways:sticky sideways:top-0 sideways:h-screen sideways:overflow-clip">
        <div data-heading className="sideways:absolute sideways:top-36 sideways:left-[5.5vw]">
          {heading}
        </div>
        <div data-project className="sideways:absolute sideways:inset-0">
          <div data-line="top" aria-hidden="true" className={lineClass}>
            <div className="h-full bg-line" />
          </div>
          {children}
          <div data-line="bottom" aria-hidden="true" className={lineClass}>
            <div className="h-full bg-line" />
          </div>
        </div>
      </div>
    </div>
  );
}
