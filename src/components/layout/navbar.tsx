"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import Image from "next/image";
import logo from "@/assets/images/logo-avengers-doomsday.webp";
import { ScrollLink } from "@/components/ui/scroll-link";
import { TitleText } from "@/components/ui/title-text";
import { FINALE_LINK, NAV_ITEMS, RELEASE_LABEL } from "@/lib/site";
import { cn, EASE } from "@/lib/utils";

const MENU_ITEMS = [...NAV_ITEMS, FINALE_LINK];

export function Navbar() {
  const { lock, unlock } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 48));

  // Track which chapter is crossing the middle of the viewport.
  useEffect(() => {
    const ids = ["top", ...MENU_ITEMS.map((item) => item.id)];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id === "top" ? null : entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Mobile menu: lock scroll, close on Escape, move focus into the dialog.
  useEffect(() => {
    if (!open) return;
    lock();
    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [open, lock, unlock]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    unlock();
  }, [unlock]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-700",
          scrolled || open
            ? "border-mist/6 bg-ink/60 backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <motion.div
          aria-hidden
          style={{ scaleX: progress }}
          className="absolute inset-x-0 -bottom-px h-px origin-left bg-linear-to-r from-jade/0 via-jade to-jade-bright"
        />

        <nav
          aria-label="Primary"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-6 lg:px-10"
        >
          <ScrollLink
            href="#top"
            onNavigate={closeMenu}
            className="group flex items-center gap-3"
            aria-label="Avengers: Doomsday — back to top"
          >
            <Image
              src={logo}
              alt=""
              loading="eager"
              sizes="(min-width: 1024px) 141px, (min-width: 640px) 121px, 101px"
              className="h-10 w-auto drop-shadow-[0_0_10px_rgba(0,168,107,0.25)] transition-[filter,transform] duration-500 ease-cinematic group-hover:scale-[1.04] group-hover:drop-shadow-[0_0_14px_rgba(57,255,140,0.45)] sm:h-12 lg:h-14"
            />
          </ScrollLink>

          <ul className="hidden items-center md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <ScrollLink
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "relative block px-3 py-2 text-[0.95rem] font-medium transition-colors duration-300 lg:px-4",
                      isActive ? "text-mist" : "text-gunmetal hover:text-mist",
                    )}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-indicator"
                        aria-hidden
                        className="absolute inset-x-3 -bottom-0.5 h-px bg-jade shadow-[0_0_12px_rgba(0,168,107,0.9)] lg:inset-x-4"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </ScrollLink>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            {/* Poster billing line: "In cinemas" over the date, cast in the title metal */}
            <ScrollLink
              href={`#${FINALE_LINK.id}`}
              aria-current={active === FINALE_LINK.id ? "location" : undefined}
              className="group relative hidden flex-col items-end py-1.5 sm:flex"
            >
              <span
                className={cn(
                  "text-xs font-medium leading-none transition-colors duration-300",
                  active === FINALE_LINK.id ? "text-jade-bright" : "text-gunmetal group-hover:text-jade-bright",
                )}
              >
                In cinemas
              </span>
              <span className="mt-1.5 font-display text-[1.45rem] font-bold leading-none">
                <TitleText compact>{RELEASE_LABEL}</TitleText>
              </span>
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-0 -bottom-0.5 h-px origin-right bg-jade shadow-[0_0_12px_rgba(0,168,107,0.9)] transition-transform duration-500 ease-cinematic",
                  active === FINALE_LINK.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                )}
              />
            </ScrollLink>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid size-10 place-items-center border border-mist/15 text-mist transition-colors hover:border-jade/60 hover:text-jade md:hidden"
            >
              {open ? (
                <X size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden />
              ) : (
                <Menu size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden />
              )}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-ink/95 px-6 pb-10 pt-28 backdrop-blur-2xl md:hidden"
          >
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } } }}
              className="relative flex flex-col"
            >
              {MENU_ITEMS.map((item) => (
                <motion.li
                  key={item.id}
                  variants={{
                    hidden: { opacity: 0, y: 24 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
                  }}
                >
                  <ScrollLink
                    href={`#${item.id}`}
                    onNavigate={closeMenu}
                    aria-current={active === item.id ? "location" : undefined}
                    className="block border-b border-mist/10 py-5 font-display text-[1.9rem] font-bold uppercase leading-none text-mist transition-colors aria-[current=location]:text-jade"
                  >
                    {item.label}
                  </ScrollLink>
                </motion.li>
              ))}
            </motion.ul>
            <p className="relative mt-auto pt-10 text-sm text-gunmetal">
              Unofficial fan site. In cinemas {RELEASE_LABEL}.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
