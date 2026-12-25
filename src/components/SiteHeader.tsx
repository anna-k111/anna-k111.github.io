"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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

/** Logo and menu shown on every page. Below `md` the menu opens full screen. */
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

  // The phone menu is hidden on wide screens, so close it if the window grows past `md`.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 48rem)");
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
    navItems.map((item) => (
      <li key={item.href}>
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

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-10">
              {links(
                "font-mono text-xs tracking-[0.3em] text-menu uppercase transition-colors hover:text-bright focus-visible:text-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bright",
              )}
            </ul>
          </nav>

          <button
            type="button"
            onClick={openMenu}
            aria-haspopup="dialog"
            aria-expanded={open}
            className={`${toggleClass} md:hidden`}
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

      {/* Phone menu. A modal dialog keeps focus inside and closes on Escape. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-x-hidden overflow-y-auto bg-page text-bright"
      >
        {open && (
          <div aria-hidden="true" className="menu-edge-glow pointer-events-none fixed inset-0">
            {glitter && (
              <div className="menu-edge-mask h-full w-full">
                <GlitterWrap />
              </div>
            )}
          </div>
        )}

        <div className="relative flex min-h-full flex-col">
          <div className={`${barClass} shrink-0`}>
            <Logo onClick={closeMenu} />
            <button ref={closeRef} type="button" onClick={closeMenu} className={toggleClass}>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="2">
                <path d="M3 3l14 14M17 3L3 17" />
              </svg>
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
