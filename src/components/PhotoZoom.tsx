"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import type { Photo } from "@/content/photos";

// Times are in milliseconds.
const ZOOM_MS = 650; // growing from the page and shrinking back
const MAGNIFY_MS = 450; // the second click
const SHARPEN_MS = 400; // fading the large file in over the small one
const STEP_MS = 450; // moving to another photo with the arrows
const STEP_DISTANCE = 40; // how far that photo slides in, in pixels
const MAGNIFY = 2.5; // how much bigger the second click makes the photo
const EASE = "cubic-bezier(0.45, 0, 0.2, 1)"; // gentle start and finish
const FADE_EASE = "ease-in-out"; // the dark background

const duration = (ms: number) => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms);

const arrowClass =
  "flex h-11 w-11 touch-manipulation items-center justify-center rounded-full bg-page/70 focus-visible:outline-2 focus-visible:outline-bright aria-disabled:opacity-30";

/** The transform that makes something laid out at `to` look like it is at `from`. */
function fromBox(from: DOMRect, to: DOMRect) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
}

type PhotoZoomProps = {
  photo: Photo;
  /** Shown until the large file has loaded. A block of photos has several, side by side. */
  smallSrcs: string[];
  /** The photo on the page that this one grows out of. */
  tile: HTMLElement;
  onClosed: () => void;
  /** Show the photo before or after this one. Left out at the first and last photo. */
  onPrevious?: () => void;
  onNext?: () => void;
};

/**
 * One photo filling the screen. Clicking it magnifies it; X, Escape or a click outside closes it.
 * Touch screens also get arrows to the previous and next photo.
 */
export default function PhotoZoom({ photo, smallSrcs, tile, onClosed, onPrevious, onNext }: PhotoZoomProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const dragged = useRef(false);
  const [magnified, setMagnified] = useState(false);
  const [sharp, setSharp] = useState<string>(); // the photo whose large file has loaded
  // Each photo of a block gets about as wide as a phone screen.
  const magnify = Math.max(MAGNIFY, smallSrcs.length);
  // The arrows change `tile`, but the opening animation always starts from the first one.
  const [openedFrom] = useState(tile);

  useEffect(() => {
    const dialog = dialogRef.current;
    const picture = photoRef.current;
    if (!dialog || !picture) return;
    dialog.showModal();
    picture.focus({ preventScroll: true });
    const timing = { duration: duration(ZOOM_MS), easing: EASE };
    picture.animate(
      [{ transform: fromBox(openedFrom.getBoundingClientRect(), picture.getBoundingClientRect()) }, { transform: "none" }],
      timing,
    );
    shadeRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, easing: FADE_EASE });
    return () => dialog.close();
  }, [openedFrom]);

  async function close() {
    const picture = photoRef.current;
    if (closing.current || !picture) return;
    closing.current = true;
    const timing: KeyframeAnimationOptions = { duration: duration(ZOOM_MS), easing: EASE, fill: "forwards" };
    const shrink = picture.animate(
      [{ transform: "none" }, { transform: fromBox(tile.getBoundingClientRect(), picture.getBoundingClientRect()) }],
      timing,
    );
    shadeRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, easing: FADE_EASE });
    await shrink.finished.catch(() => {});
    flushSync(onClosed);
    tile.focus({ preventScroll: true });
  }

  function step(show: (() => void) | undefined, direction: 1 | -1) {
    if (!show || closing.current) return;
    flushSync(() => {
      setMagnified(false);
      show();
    });
    photoRef.current?.animate(
      [{ transform: `translateX(${direction * STEP_DISTANCE}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: duration(STEP_MS), easing: EASE },
    );
  }

  function toggleMagnify(event: MouseEvent) {
    const picture = photoRef.current;
    const scroller = scrollerRef.current;
    if (dragged.current || closing.current || !picture || !scroller) return;

    const before = picture.getBoundingClientRect();
    // Zoom towards the clicked point. Keyboard clicks have no position, so use the middle.
    const byKeyboard = event.detail === 0;
    const px = byKeyboard ? innerWidth / 2 : event.clientX;
    const py = byKeyboard ? innerHeight / 2 : event.clientY;
    const shareX = (px - before.left) / before.width;
    const shareY = (py - before.top) / before.height;

    flushSync(() => setMagnified(!magnified));
    const laidOut = picture.getBoundingClientRect();
    scroller.scrollLeft += laidOut.left + shareX * laidOut.width - px;
    scroller.scrollTop += laidOut.top + shareY * laidOut.height - py;
    picture.animate([{ transform: fromBox(before, picture.getBoundingClientRect()) }, { transform: "none" }], {
      duration: duration(MAGNIFY_MS),
      easing: EASE,
    });
  }

  // Touch screens scroll a magnified photo by themselves; a mouse drags it.
  function startDrag(event: PointerEvent) {
    dragged.current = false;
    const scroller = scrollerRef.current;
    if (!magnified || !scroller || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, left: scroller.scrollLeft, top: scroller.scrollTop };
  }

  function moveDrag(event: PointerEvent) {
    const start = drag.current;
    const scroller = scrollerRef.current;
    if (!start || !scroller) return;
    if (event.buttons === 0) {
      drag.current = null;
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) > 4) dragged.current = true;
    scroller.scrollLeft = start.left - dx;
    scroller.scrollTop = start.top - dy;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Zoomed photo"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={(event) => {
        // React closes and reopens the dialog once in development; ignore that.
        if (!event.currentTarget.open) onClosed();
      }}
      className="photo-zoom fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent text-bright"
    >
      <div ref={shadeRef} aria-hidden="true" className="absolute inset-0 bg-page/95" />

      <div
        ref={scrollerRef}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={() => (drag.current = null)}
        onClick={(event) => {
          if (event.target === event.currentTarget && !dragged.current) close();
        }}
        className="absolute inset-0 flex overflow-auto overscroll-contain [scrollbar-width:none]"
      >
        {/* The small copy shows behind the large one while that loads. */}
        <button
          key={photo.name}
          ref={photoRef}
          type="button"
          onClick={toggleMagnify}
          aria-pressed={magnified}
          className={`photo-zoom-picture m-auto block shrink-0 origin-top-left bg-no-repeat focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright ${magnified ? "cursor-zoom-out" : "cursor-zoom-in"}`}
          style={
            {
              "--ratio": photo.width / photo.height,
              "--magnify": magnified ? magnify : 1,
              backgroundImage: smallSrcs.map((src) => `url(${src})`).join(", "),
              backgroundSize: `${100 / smallSrcs.length}% 100%`,
              backgroundPosition: smallSrcs.map((_, i) => `${(i / Math.max(1, smallSrcs.length - 1)) * 100}% 0`).join(", "),
            } as CSSProperties
          }
        >
          <Image
            src={`/photography/${photo.name}-large.webp`}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="eager"
            draggable={false}
            onLoad={() => setSharp(photo.name)}
            className={`block h-auto w-full transition-opacity ease-in-out motion-reduce:transition-none ${sharp === photo.name ? "" : "opacity-0"}`}
            style={{ transitionDuration: `${SHARPEN_MS}ms` }}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={close}
        aria-label="Close photo"
        className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-page/70 focus-visible:outline-2 focus-visible:outline-bright md:right-8"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="2">
          <path d="M3 3l14 14M17 3L3 17" />
        </svg>
      </button>

      {/* Touch screens only. They sit in the space kept free below the photo. */}
      <div className="absolute bottom-2.5 left-1/2 hidden -translate-x-1/2 gap-12 pointer-coarse:flex">
        <button
          type="button"
          onClick={() => step(onPrevious, -1)}
          aria-disabled={!onPrevious}
          aria-label="Previous photo"
          className={arrowClass}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 10H2M9 3l-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => step(onNext, 1)}
          aria-disabled={!onNext}
          aria-label="Next photo"
          className={arrowClass}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 10h16M11 3l7 7-7 7" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
