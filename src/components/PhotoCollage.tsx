"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { collage, photos, type Photo } from "@/content/photos";
import PhotoZoom from "./PhotoZoom";

gsap.registerPlugin(ScrollTrigger);

/** The opening animation. Times are in milliseconds. Reload the page to replay it. */
const OPENING = {
  printStep: 200, // wait between one photo and the next
  printDuration: 350, // how long each photo takes to print
  hold: 150, // pause on the finished stack
  settle: 1000, // how long photos take to glide into place
  settleStagger: 25, // wait between one photo leaving the stack and the next
  stackStart: 0.25, // size of the first photo, as a share of the window
  stackEnd: 0.5, // size of the stack before it spreads out
  stackShape: 3 / 4, // width / height every photo is cropped to in the stack
};

/**
 * Scrolling moves down the collage while zooming in on one photo, then back out on the way to the bottom.
 * Distances are in window heights. Refresh the page after changing these.
 */
const SCROLL_ZOOM = {
  start: { x: 357, y: 179 }, // the point the zoom starts from, measured like x and y in photos.ts
  photo: "mcgill_seasons", // the photo it is largest on, by its name in photos.ts
  width: 0.5, // how much of the window's width that photo then fills
  in: 1, // how much scrolling it takes to zoom in
  hold: 0.1, // how much scrolling it stays at its largest for
  out: 1, // how much scrolling it takes to zoom out
};

/** Windows wide enough for the collage: Tailwind's `md`. */
const COLLAGE = "(min-width: 48rem) and (prefers-reduced-motion: no-preference)";

const PRINT_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const SETTLE_EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

/** Start anyway if the photos are still loading after this long. */
const MAX_LOAD_WAIT = 2500;
/** Prints the photos in the middle of the window, cropped to one shape, then glides them to where they are laid out. */
function animateOpening(heading: HTMLElement, tiles: HTMLElement[]) {
  const { clientWidth: vw, clientHeight: vh } = document.documentElement;
  const settleStart = OPENING.printStep * (tiles.length - 1) + OPENING.printDuration + OPENING.hold;

  // Measure everything before animating anything.
  const boxes = tiles.map((tile) => tile.getBoundingClientRect());

  const animations = tiles.flatMap((tile, i) => {
    const box = boxes[i];
    const shape = OPENING.stackShape;
    // How much of each side to crop so that the photo has the stack's shape. Its middle stays visible.
    const cropX = Math.max(0, 1 - (box.height * shape) / box.width) * 50;
    const cropY = Math.max(0, 1 - box.width / shape / box.height) * 50;
    const croppedWidth = box.width * (1 - cropX / 50);

    const inStack = (share: number) => {
      const width = Math.min(vh, vw * 1.3) * share * Math.sqrt(shape);
      const dx = vw / 2 - (box.left + box.width / 2);
      const dy = vh / 2 - (box.top + box.height / 2);
      return `translate(${dx}px, ${dy}px) scale(${width / croppedWidth})`;
    };

    const printStart = i * OPENING.printStep;
    const printEnd = printStart + OPENING.printDuration;
    // The top of the stack leaves first.
    const leave = settleStart + (tiles.length - 1 - i) * OPENING.settleStagger;
    const total = leave + OPENING.settle;
    const unprinted = `inset(${cropY}% ${cropX}% ${100 - cropY}% ${cropX}%)`;
    const cropped = `inset(${cropY}% ${cropX}% ${cropY}% ${cropX}%)`;

    return [
      tile.animate(
        [
          { transform: inStack(OPENING.stackStart), offset: 0, easing: "linear" },
          { transform: inStack(OPENING.stackEnd), offset: settleStart / total, easing: "linear" },
          { transform: inStack(OPENING.stackEnd), offset: leave / total, easing: SETTLE_EASE },
          { transform: "translate(0px, 0px) scale(1)", offset: 1 },
        ],
        { duration: total },
      ),
      // Print from top to bottom, then uncrop on the way to the collage.
      tile.animate(
        [
          { clipPath: unprinted, offset: 0 },
          { clipPath: unprinted, offset: printStart / total, easing: PRINT_EASE },
          { clipPath: cropped, offset: printEnd / total },
          { clipPath: cropped, offset: leave / total, easing: SETTLE_EASE },
          { clipPath: "inset(0% 0% 0% 0%)", offset: 1 },
        ],
        { duration: total },
      ),
    ];
  });

  animations.push(
    heading.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: settleStart,
      duration: OPENING.settle,
      fill: "backwards",
    }),
  );
  return animations;
}

/** Distance from the top left of `ancestor` to the middle of `element`, ignoring any zoom. */
function middleOf(element: HTMLElement, ancestor: HTMLElement) {
  let x = element.offsetWidth / 2;
  let y = element.offsetHeight / 2;
  for (let node: HTMLElement | null = element; node && node !== ancestor; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

/**
 * The collage stays in place while the page scrolls, and is moved and zoomed like a camera following a path:
 * from the starting point, to the chosen photo at full zoom, to the bottom of the collage.
 */
function animateScrollZoom(root: HTMLElement) {
  const find = gsap.utils.selector(root);
  const [track] = find<HTMLElement>("[data-track]");
  const [sticky] = find<HTMLElement>("[data-sticky]");
  const [zoomer] = find<HTMLElement>("[data-zoomer]");
  const [list] = find<HTMLElement>("[data-list]");
  const [target] = find<HTMLElement>(`[data-photo="${SCROLL_ZOOM.photo}"]`);

  const { clientWidth: vw, clientHeight: vh } = document.documentElement;
  const menu = document.querySelector("header")?.offsetHeight ?? 0;
  const spaceBelow = parseFloat(getComputedStyle(root).paddingBottom);
  const top = track.getBoundingClientRect().top + window.scrollY;
  const left = zoomer.offsetLeft;

  // The photo fits between the menu and the same space at the bottom of the window.
  const maxScale = Math.max(
    1,
    Math.min((vw * SCROLL_ZOOM.width) / target.offsetWidth, ((vh - menu * 2) * 0.98) / target.offsetHeight),
  );

  // Each stop on the path is a point of the collage (x, y) and where in the window it is shown.
  const unit = list.offsetWidth / collage.width;
  const startX = list.offsetLeft + SCROLL_ZOOM.start.x * unit;
  const startY = list.offsetTop + SCROLL_ZOOM.start.y * unit;
  const photo = middleOf(target, zoomer);
  // How far the page would scroll without any zoom.
  const travel = Math.max(0, top + zoomer.offsetHeight + spaceBelow - vh);
  const stops = {
    start: { x: startX, y: startY, windowX: left + startX, windowY: top + startY },
    photo: { ...photo, windowX: vw / 2, windowY: vh / 2 },
    end: { x: photo.x, y: vh / 2 + travel - top, windowX: left + photo.x, windowY: vh / 2 },
  };

  const zoomEase = gsap.parseEase("sine.out"); // Starts right away and slows down towards the photo.
  const moveEase = gsap.parseEase("sine.inOut");

  /** The collage's transform at a point of the path, from 0 to 1. */
  const cameraAt = (progress: number) => {
    const scrolled = progress * (SCROLL_ZOOM.in + SCROLL_ZOOM.hold + SCROLL_ZOOM.out);
    const zoomingIn = scrolled < SCROLL_ZOOM.in;
    const outAt = scrolled - SCROLL_ZOOM.in - SCROLL_ZOOM.hold;
    const t = zoomingIn ? scrolled / SCROLL_ZOOM.in : outAt > 0 ? Math.min(1, outAt / SCROLL_ZOOM.out) : 0;
    const [from, to] = zoomingIn ? [stops.start, stops.photo] : [stops.photo, stops.end];

    const scale = 1 + (maxScale - 1) * zoomEase(zoomingIn ? t : 1 - t);
    const between = gsap.utils.interpolate(from, to, moveEase(t));
    return {
      scale,
      x: between.windowX - left - between.x * scale,
      y: between.windowY - top - between.y * scale,
    };
  };

  const distance = vh * (SCROLL_ZOOM.in + SCROLL_ZOOM.hold + SCROLL_ZOOM.out);
  gsap.set(track, { height: distance + vh - top - spaceBelow });
  gsap.set(sticky, { position: "sticky", top, height: vh - top - spaceBelow });
  gsap.set(zoomer, { transformOrigin: "0 0" });

  const update = ({ progress }: ScrollTrigger) => {
    gsap.set(zoomer, cameraAt(progress));
  };
  update(ScrollTrigger.create({ start: 0, end: distance, onUpdate: update, onRefresh: update }));

  /** Where to scroll to see a photo best: whole if possible, and close to the middle of the window. */
  const scrollFor = (tile: HTMLElement) => {
    const middle = middleOf(tile, zoomer);
    const steps = 100;
    let best = { score: Infinity, progress: 0 };
    for (let step = 0; step <= steps; step++) {
      const { scale, x, y } = cameraAt(step / steps);
      const fromMiddleX = Math.abs(left + x + middle.x * scale - vw / 2);
      const fromMiddleY = Math.abs(top + y + middle.y * scale - vh / 2);
      const cutOff =
        Math.max(0, fromMiddleX + (tile.offsetWidth * scale) / 2 - vw / 2) +
        Math.max(0, fromMiddleY + (tile.offsetHeight * scale) / 2 - (vh / 2 - menu));
      const score = cutOff * 100 + fromMiddleX + fromMiddleY;
      if (score < best.score) best = { score, progress: step / steps };
    }
    return best.progress * distance;
  };

  const cleanUp = () => {
    gsap.set(zoomer, { clearProps: "transform" });
  };
  return { scrollFor, cleanUp };
}

/** The small files of a photo. A block has several, side by side. */
const smallSrcs = (photo: Photo) => (photo.parts ?? [photo.name]).map((name) => `/photography/${name}.webp`);

/** Photo collage. Every visit plays an opening; clicking a photo zooms in on it. */
export default function PhotoCollage({ title }: { title: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [zoomed, setZoomed] = useState<{ index: number; tile: HTMLElement } | null>(null);

  /** Where to scroll to see a photo. Only set while the collage zooms with scrolling. */
  const scrollFor = useRef<((tile: HTMLElement) => number) | null>(null);

  function scrollToTile(tile: HTMLElement) {
    if (!scrollFor.current) {
      tile.scrollIntoView({ block: "center", behavior: "instant" });
      return;
    }
    window.scrollTo({ top: scrollFor.current(tile), behavior: "instant" });
    ScrollTrigger.update(); // Without waiting for the next frame.
  }

  /** The zoom can push a photo out of the window, so go to it when it is reached with the keyboard. */
  function showFocused(tile: HTMLElement) {
    if (!scrollFor.current || !tile.matches(":focus-visible")) return;
    // Wait for the browser's own scrolling to the photo, which doesn't know about the zoom.
    requestAnimationFrame(() => {
      ScrollTrigger.update();
      const box = tile.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) scrollToTile(tile);
    });
  }

  /** Shows another photo while zoomed, and scrolls the page to it so that closing lands there. */
  function zoomTo(index: number) {
    const tile = rootRef.current?.querySelectorAll<HTMLElement>("[data-photo]")[index];
    if (!tile) return;
    scrollToTile(tile);
    setZoomed({ index, tile });
  }

  useEffect(() => {
    const root = rootRef.current;
    const heading = headingRef.current;
    if (!root || !heading) return;

    // The collage is hidden until this is set (see globals.css), so it never flashes before the opening.
    const show = () => root.setAttribute("data-ready", "");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show();
      return;
    }

    const tiles = [...root.querySelectorAll<HTMLElement>("[data-tile]")];
    const listeners = new AbortController();
    let animations: Animation[] = [];
    let ended = false;

    const media = gsap.matchMedia(root);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let size = "";
    // The height of a touch screen's window changes whenever its address bar hides, which doesn't matter here.
    const measure = () =>
      `${window.innerWidth} ${window.matchMedia("(pointer: coarse)").matches ? "" : window.innerHeight}`;

    const buildScrollZoom = () => {
      size = measure();
      media.revert();
      media.add(COLLAGE, () => {
        const zoom = animateScrollZoom(root);
        scrollFor.current = zoom.scrollFor;
        return () => {
          scrollFor.current = null;
          zoom.cleanUp();
        };
      });
    };
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (ended && measure() !== size) buildScrollZoom();
      }, 150);
    };
    window.addEventListener("resize", onResize);

    const end = () => {
      if (ended) return;
      ended = true;
      listeners.abort();
      animations.forEach((animation) => animation.cancel());
      buildScrollZoom();
      show();
    };

    // Any click, tap, scroll or key press skips to the finished collage.
    const options = { capture: true, signal: listeners.signal };
    window.addEventListener(
      "click",
      (event) => {
        // Skipping shouldn't also zoom in on the photo under the pointer. Menu links still work.
        if (root.contains(event.target as Node)) event.stopPropagation();
        end();
      },
      options,
    );
    for (const type of ["wheel", "touchmove", "keydown", "resize"]) {
      window.addEventListener(type, end, { ...options, passive: true });
    }

    const loaded = Promise.allSettled([...root.querySelectorAll("img")].map((img) => img.decode()));
    const timeout = new Promise((resolve) => setTimeout(resolve, MAX_LOAD_WAIT));
    Promise.race([loaded, timeout]).then(() => {
      if (ended) return;
      // The stack is centered in the window, so it needs the page to be at the top.
      window.scrollTo({ top: 0, behavior: "instant" });
      animations = animateOpening(heading, tiles);
      show();
      Promise.all(animations.map((animation) => animation.finished)).then(end, () => {});
    });

    return () => {
      ended = true;
      listeners.abort();
      animations.forEach((animation) => animation.cancel());
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      media.revert();
    };
  }, []);

  return (
    // Takes in the space PageShell leaves around it, so that the zoomed collage is only cut off at the window's edges.
    <div ref={rootRef} className="photo-collage -mt-32 -mb-24 pt-32 pb-24 md:overflow-clip">
      <noscript>
        <style>{".photo-collage { visibility: visible !important; }"}</style>
      </noscript>

      <div data-track>
        <div data-sticky>
          <div data-zoomer className="relative mx-auto w-full max-w-[1500px] px-6 md:px-10">
            <h1 ref={headingRef} className="font-display text-5xl tracking-[0.06em] text-bright sm:text-7xl">
              {title}
            </h1>

            {/* Phones: one column. Wider: placed freely, as in photos.ts. */}
            <ul
              data-list
              className="mt-10 grid gap-y-6 md:relative md:block md:aspect-(--collage-ratio)"
              style={{ "--collage-ratio": `${collage.width} / ${collage.height}` } as CSSProperties}
            >
              {photos.map((photo, i) => (
                <li
                  key={photo.name}
                  className="md:absolute md:top-(--y) md:left-(--x) md:w-(--w)"
                  style={
                    {
                      "--x": `${(photo.x / collage.width) * 100}%`,
                      "--y": `${(photo.y / collage.height) * 100}%`,
                      "--w": `${(photo.w / collage.width) * 100}%`,
                    } as CSSProperties
                  }
                >
                  <button
                    type="button"
                    data-photo={photo.name}
                    onFocus={(event) => showFocused(event.currentTarget)}
                    aria-haspopup="dialog"
                    aria-label={photo.parts && photo.alt}
                    onClick={(event) => setZoomed({ index: i, tile: event.currentTarget })}
                    // A zoomed photo leaves its place on the page until it returns.
                    className={`flex w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright ${zoomed?.index === i ? "opacity-0" : ""}`}
                  >
                    {smallSrcs(photo).map((src, _, all) => (
                      <span key={src} data-tile className="block min-w-0 flex-1 bg-line">
                        <Image
                          src={src}
                          alt={photo.parts ? "" : photo.alt}
                          width={photo.width / all.length}
                          height={photo.height}
                          loading="eager"
                          fetchPriority="low" // Let the page's code load first, so the opening can start.
                          className="h-auto w-full"
                        />
                      </span>
                    ))}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {zoomed && (
        <PhotoZoom
          photo={photos[zoomed.index]}
          smallSrcs={smallSrcs(photos[zoomed.index])}
          tile={zoomed.tile}
          onPrevious={zoomed.index > 0 ? () => zoomTo(zoomed.index - 1) : undefined}
          onNext={zoomed.index < photos.length - 1 ? () => zoomTo(zoomed.index + 1) : undefined}
          onClosed={() => setZoomed(null)}
        />
      )}
    </div>
  );
}
