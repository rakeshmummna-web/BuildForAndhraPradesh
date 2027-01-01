'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { EVENT_META } from '@/data/eventData';
import { BlurFade, CountUp } from './motion';

function useCountdown(targetISO: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, closed: false });

  useEffect(() => {
    const update = () => {
      const diff = new Date(targetISO).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, mins: 0, closed: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      setTimeLeft({ days, hours, mins, closed: false });
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, [targetISO]);

  return timeLeft;
}

export function HeroSection() {
  const countdown = useCountdown(EVENT_META.registrationDeadlineISO);

  return (
    <section className="relative border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-8 sm:pt-10 sm:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
          {/* Left copy */}
          <div className="lg:col-span-7">
            <BlurFade immediate delay={0.02} y={8}>
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.08em] text-brand">
                {EVENT_META.universityShort} · 30-Days Challenge · {EVENT_META.edition}
              </p>
            </BlurFade>

            <BlurFade immediate delay={0.05} y={10}>
              <h1 className="mt-2.5 font-bold leading-[1.16] tracking-[-0.03em] text-ink">
                <span className="block whitespace-nowrap text-[clamp(1.08rem,4.8vw,2rem)] sm:text-[31px] lg:text-[33px] xl:text-[37px]">
                  30 days Techno-Intellect Challenge
                </span>
                <span className="mt-1 block text-[16px] sm:text-[20px] font-semibold text-muted">
                  To
                </span>
                <span className="block whitespace-nowrap text-[clamp(1.15rem,4.8vw,1.95rem)] sm:text-[29px] lg:text-[31px] xl:text-[34px] font-bold text-brand">
                  Empower / Innovate / Create
                </span>
                <span className="mt-0.5 block text-[16px] sm:text-[20px] font-semibold text-muted">
                  For
                </span>
                <span className="block whitespace-nowrap text-[clamp(1.3rem,5.4vw,2.25rem)] sm:text-[35px] lg:text-[38px] xl:text-[42px] font-bold text-ink">
                  Frontier Andhra Pradesh
                </span>
              </h1>
            </BlurFade>

            <BlurFade immediate delay={0.18} y={10}>
              <p className="mt-3 text-[16.5px] sm:text-[19px] font-medium leading-[1.45] text-ink">
                {EVENT_META.initiative}
              </p>
            </BlurFade>

            <BlurFade immediate delay={0.24} y={10}>
              <p className="mt-2 inline-flex items-start gap-2 text-[14px] sm:text-[15px] text-muted">
                <MapPin className="h-4 w-4 text-brand shrink-0 mt-0.5" />
                <span>{EVENT_META.venue}</span>
              </p>
            </BlurFade>

            <BlurFade immediate delay={0.3} y={10}>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                {EVENT_META.registrationOpen ? (
                  <Link
                    href="/register"
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
                  >
                    Register your team
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                ) : (
                  <Link
                    href="/track"
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
                  >
                    Track your pass
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                )}
                <a
                  href="#timeline"
                  className="inline-flex items-center justify-center rounded-md border border-line bg-canvas px-6 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-subtle active:scale-[0.98]"
                >
                  View official timeline
                </a>
                {EVENT_META.registrationOpen ? (
                  <Link
                    href="/track"
                    className="inline-flex items-center justify-center px-3 py-2 text-[14.5px] font-medium text-ink/80 transition-colors hover:text-brand"
                  >
                    Track pass
                  </Link>
                ) : (
                  <span className="inline-flex items-center justify-center rounded-md border border-brand/25 bg-brand-soft px-3.5 py-2 text-[13px] font-semibold text-brand">
                    Registrations closed
                  </span>
                )}
              </div>
            </BlurFade>
          </div>

          {/* Right side: Bold Official Andhra Pradesh Map */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col items-center justify-center"
          >
            <div className="relative w-full max-w-[320px] sm:max-w-[370px] lg:max-w-[420px] aspect-[640/590]">
              <Image
                src="/images/ap-map.svg"
                alt="Map of Andhra Pradesh"
                fill
                priority
                className="object-contain drop-shadow-[0_10px_22px_rgba(29,78,216,0.28)] dark:drop-shadow-[0_10px_24px_rgba(59,130,246,0.38)]"
                unoptimized
              />
            </div>
            <p className="mt-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
              Andhra Pradesh · UCIFT
            </p>
          </motion.div>
        </div>
      </div>

      {/* Architectural hairline metadata bar (3 balanced columns, no live registration count) */}
      <div className="border-t border-line bg-surface">
        <BlurFade immediate delay={0.36} y={6}>
          <div className="mx-auto grid max-w-6xl grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line">
            <div className="px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
              <div className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-muted">
                Duration
              </div>
              <div className="mt-0.5 text-[20px] sm:text-[23px] font-semibold tracking-tight text-ink tabular-nums">
                <CountUp value={30} suffix=" Days" />
              </div>
              <div className="mt-0.5 text-[12px] text-muted tabular-nums">
                {EVENT_META.launchDate} to {EVENT_META.resultsAnnouncementDate}
              </div>
            </div>

            <div className="px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
              <div className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-muted">
                Team size
              </div>
              <div className="mt-0.5 text-[20px] sm:text-[23px] font-semibold tracking-tight text-ink tabular-nums">
                3 – 5 Students
              </div>
              <div className="mt-0.5 text-[12px] text-muted">
                {EVENT_META.eligibility}
              </div>
            </div>

            <div className="px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
              <div className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-muted">
                Last date to register
              </div>
              <div className="mt-0.5 text-[20px] sm:text-[23px] font-semibold tracking-tight text-ink tabular-nums">
                {EVENT_META.registrationDeadline}
              </div>
              <div className="mt-0.5 text-[12px] text-muted tabular-nums">
                {!EVENT_META.registrationOpen || countdown.closed
                  ? 'Registrations closed'
                  : `Closes in ${countdown.days}d ${String(countdown.hours).padStart(2, '0')}h ${String(countdown.mins).padStart(2, '0')}m`}
              </div>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
