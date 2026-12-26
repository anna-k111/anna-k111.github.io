"use client";

// The sideways layout is based on a timeline built using Hyperiux Vault: https://vault.hyperiux.com
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { timeline } from "@/content/timeline";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Sideways layout: sizes once zoomed in. 1em is the size of a point's text. */
const SIZES = {
  "--edge": "5.5vw", // space to the left of everything
  "--text-size": "clamp(1rem, 2.5vh, 1.9rem)",
  "--lead": "17em", // room for the title before the first point
  "--step": "max(17em, 22vw)", // distance between two points
  "--stem": "11em",
  "--text": "22em", // width of the text next to a stem
};

/** Zooming, for the sideways layout. */
const ZOOM = {
  timeline: 0.75, // size of the timeline before zooming, compared to after
  minText: 14, // but its text is never smaller than this before zooming, in pixels
  details: 0.65, // size of the contact details after zooming, compared to before
  distance: 0.5, // how much scrolling the zoom takes, in window heights
  bottomGap: 0.05, // space below the timeline before zooming, in window heights (smaller = further down)
  detailsGap: 0.04, // but it always stays at least this far below the contact details, in window heights
};

/** Animation settings. */
const MOTION = {
  tip: 0.65, // sideways: how far across the window the line draws when the page opens
  intro: 1.4, // how long the line takes to draw when the page opens, in seconds
  reveal: 260, // sideways: how many pixels of scrolling it takes for a later point to appear
  start: 0.8, // up and down: a point fades in when it is this far down the window
  fade: 0.6, // up and down: how long that takes, in seconds
};

/** How the contact details and title fold out when the page opens, in seconds. Same as on the Projects page. */
const UNFOLD = {
  step: 0.1, // delay between one piece and the next
  text: 0.7, // how long each piece takes to slide up
};

/** Start anyway if the fonts are still loading after this many milliseconds. */
const MAX_FONT_WAIT = 2000;

/** Keep in step with the `sideways` variant in globals.css. */
const SIDEWAYS = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const UPRIGHT = "(max-width: 63.99rem) and (prefers-reduced-motion: no-preference)";

/** When the last of the pieces that fold out starts, in seconds. The timeline follows from there. */
const lastUnfold = (section: HTMLElement) =>
  Math.max(0, section.querySelectorAll("[data-unfold]").length - 1) * UNFOLD.step;

/**
 * Slides the contact details and title up into place one after another: the elements marked `data-unfold`.
 * Returns the animation, and a function that puts everything back.
 */
function unfoldPieces(section: HTMLElement) {
  const opening = gsap.timeline({ defaults: { duration: UNFOLD.text, ease: "power3.out" } });
  const splits: SplitText[] = [];

  gsap.utils.toArray<HTMLElement>("[data-unfold]", section).forEach((piece, i) => {
    const at = i * UNFOLD.step;
    if (piece.dataset.unfold !== "text") {
      opening.from(piece, { opacity: 0, y: 16 }, at);
      return;
    }
    const split = SplitText.create(piece, { type: "lines", mask: "lines", aria: "none" });
    splits.push(split);
    // Room for letters that reach below the line, such as the g in "gmail".
    gsap.set(split.masks, { paddingBottom: "0.25em", marginBottom: "-0.25em" });
    opening.from(split.lines, { yPercent: 130, onComplete: () => split.revert() }, at);
  });

  return { opening, cleanUp: () => splits.forEach((split) => split.revert()) };
}

/**
 * Everything stays in place while the page scrolls. First the timeline grows and the contact
 * details shrink, then the timeline slides sideways while its line draws towards each point.
 * Returns the animation that plays when the page opens, and a function that puts the text back.
 */
function animateSideways(section: HTMLElement) {
  const find = gsap.utils.selector(section);
  const [stage] = find<HTMLElement>("[data-stage]");
  const [details] = find<HTMLElement>("[data-details]");
  const [zoomer] = find<HTMLElement>("[data-zoomer]");
  const [track] = find<HTMLElement>("[data-track]");
  const points = find<HTMLElement>("[data-point]");

  const view = stage.clientWidth;
  const height = stage.clientHeight;
  const edge = track.offsetLeft;
  const width = track.offsetWidth;
  const stem = points[0].offsetHeight;

  // Where the contact details end before and after zooming, and the room that leaves for the timeline.
  const detailsStart = details.offsetTop + details.offsetHeight;
  const detailsEnd = details.offsetTop + details.offsetHeight * ZOOM.details;
  const room = height - detailsEnd;

  // Short windows get a smaller timeline, so that nothing is cut off.
  const scaleEnd = Math.min(1, (room * 0.9) / (stem * 2));
  const textSize = parseFloat(getComputedStyle(zoomer).fontSize);
  const scaleStart = Math.min(scaleEnd, Math.max(scaleEnd * ZOOM.timeline, ZOOM.minText / textSize));
  const lineStart = Math.max(
    height * (1 - ZOOM.bottomGap) - stem * scaleStart,
    detailsStart + height * ZOOM.detailsGap + stem * scaleStart,
  );
  const lineEnd = detailsEnd + room / 2;

  const zoomDistance = height * ZOOM.distance;
  const travel = Math.max(0, edge + width * scaleEnd - view);
  const firstTip = Math.min(width, (view * MOTION.tip - edge) / scaleStart);

  // Scrolling through the extra height is what drives everything below.
  gsap.set(section, { height: height + zoomDistance + travel });
  gsap.set(zoomer, { transformOrigin: `${edge}px 50%` });

  // One unit of time in this timeline is one pixel of scrolling.
  const scroll = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true },
  });
  scroll.to(details, { scale: ZOOM.details, transformOrigin: "0 0", duration: zoomDistance }, 0);
  scroll.fromTo(
    zoomer,
    { scale: scaleStart, y: lineStart - height / 2 },
    { scale: scaleEnd, y: lineEnd - height / 2, duration: zoomDistance },
    0,
  );
  scroll.to(track, { x: -travel / scaleEnd, duration: travel }, zoomDistance);
  scroll.fromTo("[data-fill]", { scaleX: firstTip / width }, { scaleX: 1, duration: travel }, zoomDistance);

  // Plays by itself when the page opens.
  const intro = gsap.timeline({ delay: lastUnfold(section), defaults: { ease: "none" } });
  intro.from("[data-line]", { scaleX: 0, duration: MOTION.intro, ease: "power1.inOut" }, 0);

  const splits = points.map((point) => {
    const inPoint = gsap.utils.selector(point);
    const split = SplitText.create(inPoint("[data-text]"), { type: "lines", mask: "lines", aria: "none" });
    const x = point.offsetLeft;

    /** Stem, then dot, then text, starting at `at` and taking `length`. */
    const reveal = (target: gsap.core.Timeline, at: number, length: number) => {
      target.from(inPoint("[data-stem]"), { scaleY: 0, duration: length * 0.5 }, at);
      target.from(inPoint("[data-dot]"), { scale: 0, duration: length * 0.3 }, at + length * 0.3);
      target.from(
        split.lines,
        { yPercent: 110, duration: length * 0.6, ease: "power2.out", stagger: { amount: length * 0.2 } },
        at + length * 0.2,
      );
    };

    if (x <= firstTip) {
      reveal(intro, (x / firstTip) * MOTION.intro, 0.9);
    } else {
      // The moment the tip of the line reaches this point.
      const reached = zoomDistance + (travel * (x - firstTip)) / (width - firstTip);
      reveal(scroll, Math.min(reached, zoomDistance + travel - MOTION.reveal), MOTION.reveal);
    }
    return split;
  });

  return { opening: intro, cleanUp: () => splits.forEach((split) => split.revert()) };
}

/**
 * Phones and small windows: the line fills in with scrolling and points fade in as it reaches them.
 * When the page opens, the line draws after the title and then the points already in view appear.
 * Returns the animations of those.
 */
function animateUpright(section: HTMLElement, opening: boolean) {
  const find = gsap.utils.selector(section);
  // The space below the timeline lets the last point scroll up far enough to reach this.
  const start = `top ${MOTION.start * 100}%`;
  gsap.from("[data-fill]", {
    scaleY: 0,
    ease: "none",
    scrollTrigger: { trigger: find("[data-list]")[0], start, end: `clamp(bottom ${MOTION.start * 100}%)`, scrub: true },
  });
  const inView: gsap.core.Animation[] = [];
  if (opening) {
    inView.push(
      gsap.from("[data-rail], [data-line]", {
        scaleY: 0,
        transformOrigin: "0 0",
        delay: lastUnfold(section),
        duration: MOTION.intro,
        ease: "power2.out",
      }),
    );
  }
  find<HTMLElement>("[data-point]").forEach((point) => {
    const inPoint = gsap.utils.selector(point);
    const waits = opening && point.getBoundingClientRect().top < window.innerHeight * MOTION.start;
    const reveal = gsap
      .timeline({
        delay: waits ? lastUnfold(section) + inView.length * UNFOLD.step : 0,
        defaults: { duration: MOTION.fade, ease: "power2.out" },
        scrollTrigger: { trigger: point, start, toggleActions: "play none none reverse" },
      })
      .from(inPoint("[data-dot]"), { scale: 0 })
      .from(inPoint("[data-text]"), { opacity: 0, y: 16 }, 0);
    if (waits) inView.push(reveal);
  });
  return inView;
}

/**
 * Timeline with the contact details (`children`) above it. On wide screens both share the window and
 * scrolling zooms and slides the timeline. On phones or without motion it runs up and down.
 */
export default function Timeline({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let media: gsap.MatchMedia | undefined;
    let removed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let size = "";
    let opened = false;
    const openings: gsap.core.Animation[] = [];

    /** Jumps to the finished page. */
    const skip = () => openings.forEach((opening) => opening.progress(1));
    const onScroll = () => {
      if (window.scrollY > 10) skip();
    };

    // Phones change height whenever the address bar hides, which doesn't matter to the upright layout.
    const measure = () => `${window.innerWidth} ${window.matchMedia(SIDEWAYS).matches ? window.innerHeight : ""}`;

    function build() {
      if (removed || !section) return;
      size = measure();
      media?.revert();
      media = gsap.matchMedia(section);
      openings.length = 0;
      media.add(SIDEWAYS, () => {
        const { opening, cleanUp } = animateSideways(section);
        openings.push(opening);
        if (opened) opening.progress(1); // Not again after resizing.
        return cleanUp;
      });
      media.add(UPRIGHT, () => {
        openings.push(...animateUpright(section, !opened));
      });
      media.add(MOTION_OK, () => {
        if (opened) return;
        const { opening, cleanUp } = unfoldPieces(section);
        openings.push(opening);
        return cleanUp;
      });
      opened = true;
      onScroll(); // The browser may have returned to a place further down.
      section.setAttribute("data-ready", ""); // Shows everything (see globals.css).
    }

    function onResize() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (size !== "" && measure() !== size) build();
      }, 150);
    }

    // Lines of text can only be measured once the fonts are in.
    const timeout = new Promise((resolve) => setTimeout(resolve, MAX_FONT_WAIT));
    Promise.race([document.fonts.ready, timeout]).then(build);
    window.addEventListener("resize", onResize);
    // Any scroll, click, tap or key skips the opening.
    const skippers = ["wheel", "touchmove", "pointerdown", "keydown"];
    skippers.forEach((type) => window.addEventListener(type, skip, { passive: true }));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removed = true;
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      skippers.forEach((type) => window.removeEventListener(type, skip));
      window.removeEventListener("scroll", onScroll);
      media?.revert();
    };
  }, []);

  const trackWidth = `calc(var(--lead) + ${timeline.points.length + 0.4} * var(--step))`;

  return (
    <div ref={sectionRef} className="timeline" style={{ ...SIZES, "--track": trackWidth } as CSSProperties}>
      <noscript>
        <style>{".timeline [data-stage] { visibility: visible !important; }"}</style>
      </noscript>

      <div
        data-stage
        className="px-6 pb-[12vh] md:px-10 sideways:sticky sideways:top-0 sideways:h-screen sideways:overflow-clip sideways:p-0"
      >
        <div data-details className="sideways:absolute sideways:top-36 sideways:left-(--edge) sideways:z-10">
          {children}
        </div>

        <section
          data-zoomer
          aria-labelledby="timeline-title"
          className="mt-14 sideways:absolute sideways:inset-0 sideways:mt-0 sideways:text-(length:--text-size)"
        >
          <div data-track className="sideways:relative sideways:ml-(--edge) sideways:h-full sideways:w-(--track)">
            <h2
              id="timeline-title"
              data-unfold="text"
              className="font-display text-4xl leading-none tracking-[0.06em] text-bright sideways:absolute sideways:bottom-1/2 sideways:left-0 sideways:w-min sideways:pb-[0.4em] sideways:text-[2.75em]"
            >
              {timeline.title}
            </h2>
            <p
              data-unfold="text"
              className="mt-3 font-mono text-sm text-muted sideways:absolute sideways:top-1/2 sideways:left-0 sideways:mt-0 sideways:pt-[1em] sideways:text-[0.85em]"
            >
              {timeline.period}
            </p>

            <div data-list className="relative mt-12 ml-1.5 sideways:static sideways:m-0">
              <div data-rail aria-hidden="true" className="absolute top-0 left-0 h-full w-px bg-line sideways:hidden" />
              <div
                data-line
                aria-hidden="true"
                className="absolute top-0 left-0 h-full w-px origin-top sideways:top-1/2 sideways:h-px sideways:w-full sideways:origin-left"
              >
                <div data-fill className="h-full w-full origin-top bg-bright sideways:origin-left" />
              </div>

              <ol>
                {timeline.points.map((point, i) => {
                  const above = i % 2 === 0;
                  return (
                    <li
                      key={point.date}
                      data-point
                      className={`relative pb-12 pl-8 last:pb-2 sideways:absolute sideways:left-(--x) sideways:h-(--stem) sideways:w-(--text) sideways:pb-0 sideways:pl-[1.4em] ${above ? "sideways:bottom-1/2" : "sideways:top-1/2"}`}
                      style={{ "--x": `calc(var(--lead) + ${i} * var(--step))` } as CSSProperties}
                    >
                      <span
                        data-stem
                        aria-hidden="true"
                        className={`absolute top-0 left-0 hidden h-full w-px bg-bright sideways:block ${above ? "origin-bottom" : "origin-top"}`}
                      />
                      <span
                        data-dot
                        aria-hidden="true"
                        className={`absolute top-1.5 -left-1.5 size-3 rounded-full bg-bright ${above ? "sideways:-top-1.5" : "sideways:top-auto sideways:-bottom-1.5"}`}
                      />
                      <h3
                        data-text
                        className={`font-display text-2xl leading-none tracking-[0.04em] text-bright sideways:text-[1.5em] ${above ? "sideways:-mt-[0.5em]" : "sideways:pt-[0.9em]"}`}
                      >
                        {point.date}
                      </h3>
                      <p data-text className="mt-3 max-w-prose leading-relaxed text-ink sideways:mt-[0.6em]">
                        {point.text}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
