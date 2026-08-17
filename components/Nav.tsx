"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Logo } from "./Logo";
import { CtaButton } from "./Button";
import { InstagramIcon } from "./icons";
import { EASE } from "./AnimatedSection";
import type { SiteChrome } from "@/lib/types";

function telHref(phone: string) {
  return `tel:+1${phone.replace(/\D/g, "")}`;
}

export function Nav({
  ctaHref,
  phone,
  instagramUrl,
  chrome,
}: {
  ctaHref: string;
  phone: string;
  instagramUrl?: string;
  chrome: SiteChrome;
}) {
  const links = chrome.navLinks;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const reduced = useReducedMotion();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const barTone = open
    ? "text-bone/85"
    : "text-ink/75";

  const mobileMenu =
    mounted &&
    createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-between bg-olive px-6 pb-10 pt-32 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <nav aria-label="Mobile">
              <ul className="space-y-2">
                {links.map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 * i, duration: 0.45, ease: EASE }}
                  >
                    <Link
                      href={l.href}
                      className="font-display block py-2 text-4xl text-bone"
                    >
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
              className="space-y-5"
            >
              <div className="space-y-3 text-sm text-cream/85">
                <a href={telHref(phone)} className="block font-semibold text-leaf">
                  Call or text {phone}
                </a>
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-semibold text-leaf"
                  >
                    <InstagramIcon />
                    Instagram
                  </a>
                )}
              </div>
              <CtaButton href={ctaHref} variant="leaf" className="w-full">
                {chrome.navCta}
              </CtaButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
    );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-all duration-300 ${
          open
            ? "bg-olive"
            : scrolled
              ? "bg-bone/85 shadow-[0_2px_24px_rgba(44,52,36,0.08)] backdrop-blur-md"
              : "bg-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] md:px-8 ${barTone}`}
        >
          <a href={telHref(phone)} className="hover:text-sage">
            Call or text {phone}
          </a>
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-sage"
              aria-label="Welch Physiotherapy on Instagram"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Instagram</span>
            </a>
          )}
        </div>
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-5 md:h-[72px] md:px-8">
          <Logo
            allWhite={open}
            wordmark={chrome.logoWordmark}
            tagline={chrome.logoTagline}
          />
          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors hover:text-sage ${
                  pathname === l.href ? "text-sage underline underline-offset-8" : open ? "text-bone" : "text-ink"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <CtaButton href={ctaHref} className="!px-5 !py-2.5">
              {chrome.navCta}
            </CtaButton>
          </nav>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative z-[60] flex h-11 w-11 flex-col items-center justify-center gap-1.5 lg:hidden"
          >
            <span
              className={`h-0.5 w-6 rounded transition-all duration-300 ${
                open ? "translate-y-1 rotate-45 bg-bone" : "bg-ink"
              }`}
            />
            <span
              className={`h-0.5 w-6 rounded transition-all duration-300 ${
                open ? "-translate-y-1 -rotate-45 bg-bone" : "bg-ink"
              }`}
            />
          </button>
        </div>
      </div>
      {mobileMenu}
    </header>
  );
}
