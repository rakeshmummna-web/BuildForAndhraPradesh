'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X, ArrowUpRight } from 'lucide-react';
import { EVENT_META } from '@/data/eventData';
import { useTheme } from './ThemeProvider';
import { RguktEmblem } from './RguktEmblem';
import { ScrollProgress } from './motion';

const NAV_LINKS = [
  { href: '/#guidelines', label: 'Guidelines' },
  { href: '/#phases', label: 'Phases' },
  { href: '/#timeline', label: 'Timeline' },
  { href: '/#benefits', label: 'Benefits' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/phase-1', label: 'Phase 1' },
  { href: '/track', label: 'Track Team' },
];

export function Navbar() {
  const { theme, toggleTheme, mounted } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink">
          <RguktEmblem size={36} className="shrink-0" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14px] sm:text-[15px] font-bold tracking-tight text-ink">
              Techno-Intellect Challenge
            </div>
            <div className="truncate text-[10.5px] sm:text-[11px] font-medium text-muted max-w-[205px] sm:max-w-[310px] lg:max-w-[340px]">
              For Frontier Andhra Pradesh · RGUKT-AP
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 shrink-0">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative py-1 text-[13.5px] font-medium text-muted transition-colors hover:text-ink whitespace-nowrap"
            >
              {item.label}
              <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-brand transition-all duration-200 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-canvas text-ink transition-colors hover:bg-subtle active:scale-95"
          >
            {mounted && theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {EVENT_META.registrationOpen ? (
            <Link
              href="/register"
              className="group hidden sm:inline-flex items-center gap-1 rounded-md bg-brand px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-brand-hover active:scale-[0.98] whitespace-nowrap"
            >
              Register
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ) : (
            <Link
              href="/phase-1"
              className="group hidden sm:inline-flex items-center gap-1 rounded-md bg-brand px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-brand-hover active:scale-[0.98] whitespace-nowrap"
            >
              Submit Phase 1
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-canvas text-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <ScrollProgress className="bg-brand" />

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line bg-canvas text-ink lg:hidden"
          >
            <div className="px-4 py-3">
              <nav className="flex flex-col">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="border-b border-line/60 py-2.5 text-[15px] font-medium text-ink transition-colors hover:text-brand"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              {EVENT_META.registrationOpen ? (
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="mt-3 mb-1 flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2.5 text-[15px] font-medium text-white hover:bg-brand-hover"
                >
                  Register team (3–5)
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/phase-1"
                  onClick={() => setMobileOpen(false)}
                  className="mt-3 mb-1 flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2.5 text-[15px] font-medium text-white hover:bg-brand-hover"
                >
                  Submit Phase 1 Problem
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
