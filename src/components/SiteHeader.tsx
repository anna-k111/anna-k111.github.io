"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import logo from "@/app/icon.svg";
import { navItems } from "@/content/nav";
import GlitterWrap from "./GlitterWrap";
import { useHomeExit } from "./HomeExit";

const barClass = "flex h-20 items-center justify-between px-6 md:px-10";
const toggleClass =
  "flex h-11 items-center gap-3 font-mono text-xs tracking-[0.2em] text-bright uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright"
    >
      <Image src={logo} alt="Anna Kotenko, home" width={40} height={40} />
    </Link>
  );
}

/** Logo and menu shown on every page. Below `lg` (1024px) the menu opens full screen. */
export default function SiteHeader() {
  const pathname = usePathname();
  const { leaveHome } = useHomeExit();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [glitter, setGlitter] = useState(false);
  const onHome = pathname === "/";

  function openMenu() {
    dialogRef.current?.showModal();
    closeRef.current?.focus();
    setGlitter(!prefersReducedMotion());
    setOpen(true);
  }

  const closeMenu = () => dialogRef.current?.close();

  // Keep the glitter until the menu has faded out, unless it was reopened meanwhile.
  async function handleClose() {
    setOpen(false);
    const dialog = dialogRef.current;
    if (!dialog) return;
    await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
    if (!dialog.open) setGlitter(false);
  }

  // The phone menu is hidden on wide screens, so close it if the window grows past `lg`.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const onChange = () => wide.matches && dialogRef.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  // Leaving Home plays the greeting's exit first. Next.js doesn't call this for new-tab clicks.
  function handleNavigate(event: { preventDefault: () => void }, href: string) {
    if (!onHome || href === "/" || prefersReducedMotion()) return;
    event.preventDefault();
    leaveHome(href);
  }

  const links = (className: string) =>
    navItems.map((item, i) => (
      // --row staggers the phone menu's ripple (see globals.css).
      <li key={item.href} style={{ "--row": i } as CSSProperties}>
        <Link
          href={item.href}
          onClick={closeMenu}
          onNavigate={(event) => handleNavigate(event, item.href)}
          aria-current={pathname === item.href ? "page" : undefined}
          className={className}
        >
          {item.label}
        </Link>
      </li>
    ));

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 ${onHome ? "" : "bg-page"}`}>
        <div className={barClass}>
          <Logo />
          {/* to change text size change text-xs, text-sm, text-base, text-lg*/}

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-30">  {/*space between buttons*/}
              {links(
                "font-mono text-lg tracking-[0.3em] text-menu uppercase transition-colors hover:text-bright focus-visible:text-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright",
              )}
            </ul>
          </nav>

          <button
            type="button"
            onClick={openMenu}
            aria-haspopup="dialog"
            aria-expanded={open}
            className={`${toggleClass} lg:hidden`}
          >
            <span aria-hidden="true" className="flex flex-col gap-[5px]">
              <span className="block h-0.5 w-5 bg-bright" />
              <span className="block h-0.5 w-5 bg-bright" />
              <span className="block h-0.5 w-5 bg-bright" />
            </span>
            Menu
          </button>
        </div>
      </header>

      {/* Phone menu. A modal dialog keeps focus inside and closes on Escape. Its animation is in globals.css. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={handleClose}
        className="phone-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-x-hidden overflow-y-auto bg-page text-bright"
      >
        <div aria-hidden="true" className="menu-edge-glow pointer-events-none fixed inset-0">
          {glitter && (
            <div className="menu-edge-mask h-full w-full">
              <GlitterWrap />
            </div>
          )}
        </div>

        <div className="relative flex min-h-full flex-col">
          <div className={`${barClass} shrink-0`}>
            <Logo onClick={closeMenu} />
            <button ref={closeRef} type="button" onClick={closeMenu} className={toggleClass}>
              {/* The menu button's three lines, turned into an X while open. */}
              <span aria-hidden="true" className="menu-icon flex flex-col gap-[5px]">
                <span className="block h-0.5 w-5 bg-bright" />
                <span className="block h-0.5 w-5 bg-bright" />
                <span className="block h-0.5 w-5 bg-bright" />
              </span>
              Close
            </button>
          </div>

          <nav aria-label="Main" className="flex flex-1 flex-col px-8 pb-8">
            <ul className="flex flex-1 flex-col divide-y divide-line [&>li]:flex [&>li]:flex-1">
              {links(
                "flex min-h-20 w-full items-center justify-center font-mono text-2xl tracking-[0.15em] text-bright uppercase focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-bright",
              )}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
