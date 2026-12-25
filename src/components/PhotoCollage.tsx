"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { collage, photos, type Photo } from "@/content/photos";
import PhotoZoom from "./PhotoZoom";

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

/** The small files of a photo. A block has several, side by side. */
const smallSrcs = (photo: Photo) => (photo.parts ?? [photo.name]).map((name) => `/photography/${name}.webp`);

/** Photo collage. Every visit plays an opening; clicking a photo zooms in on it. */
export default function PhotoCollage({ title }: { title: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [zoomed, setZoomed] = useState<{ index: number; tile: HTMLElement } | null>(null);

  /** Shows another photo while zoomed, and scrolls the page to it so that closing lands there. */
  function zoomTo(index: number) {
    const tile = rootRef.current?.querySelectorAll<HTMLElement>("[data-photo]")[index];
    if (!tile) return;
    tile.scrollIntoView({ block: "center", behavior: "instant" });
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

    const end = () => {
      if (ended) return;
      ended = true;
      listeners.abort();
      animations.forEach((animation) => animation.cancel());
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
    };
  }, []);

  return (
    <div ref={rootRef} className="photo-collage mx-auto w-full max-w-[1500px] px-6 md:px-10">
      <noscript>
        <style>{".photo-collage { visibility: visible !important; }"}</style>
      </noscript>

      <h1 ref={headingRef} className="font-display text-5xl tracking-[0.06em] text-bright sm:text-7xl">
        {title}
      </h1>

      {/* Phones: one column. Wider: placed freely, as in photos.ts. */}
      <ul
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
              data-photo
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
