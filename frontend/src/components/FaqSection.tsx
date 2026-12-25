'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, EVENT_META } from '@/data/eventData';
import { BlurFade, WordReveal } from './motion';

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-4">
            <BlurFade y={8}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
                FAQ
              </p>
            </BlurFade>
            <h2 className="mt-2.5 text-[30px] sm:text-[36px] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
              <WordReveal text="Common questions" stagger={0.05} />
            </h2>
            <BlurFade delay={0.1}>
              <p className="mt-3 text-[14.5px] leading-[1.58] text-muted">
                Official details on eligibility, team size, AI content policy, and evaluation venues.
              </p>
            </BlurFade>
          </div>

          <BlurFade delay={0.06} className="lg:col-span-8 divide-y divide-line border-y border-line bg-canvas">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface"
                  >
                    <span className="text-[15.5px] font-medium text-ink">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-brand' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-4 pt-0.5 text-[14.5px] leading-[1.6] text-muted">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </BlurFade>
        </div>

        <BlurFade className="mt-7 sm:mt-8">
          <div className="border border-line bg-canvas p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-ink">
                Register before {EVENT_META.registrationDeadline}
              </h3>
              <p className="mt-1.5 text-[14.5px] text-muted">
                Open to students of RGUKT-AP. Teams of up to 3 students.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-2.5 text-[14.5px] font-medium text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
              >
                Register team
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center justify-center rounded-md border border-line bg-canvas px-6 py-2.5 text-[14.5px] font-medium text-ink transition-colors hover:bg-subtle active:scale-[0.98]"
              >
                Track pass
              </Link>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
