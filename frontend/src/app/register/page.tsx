'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { RegistrationWizard } from '@/components/RegistrationWizard';
import { EVENT_META } from '@/data/eventData';
import { BlurFade, WordReveal } from '@/components/motion';

export default function RegisterPage() {
  const closed = !EVENT_META.registrationOpen;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 bg-surface py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto mb-7">
            <BlurFade immediate y={8}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
                RGUKT-AP Students · 3–5 Students · Last Date: {EVENT_META.registrationDeadline}
              </p>
            </BlurFade>
            <h1 className="mt-2 text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] text-ink">
              <WordReveal
                text={closed ? 'Registrations closed' : 'Register your team'}
                immediate
                stagger={0.06}
              />
            </h1>
            <BlurFade immediate delay={0.14}>
              <p className="mt-2.5 text-[15px] sm:text-[16px] leading-[1.6] text-muted">
                {closed
                  ? 'Thank you for the overwhelming response to the 30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh (UCIFT).'
                  : 'Register your team for the 30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh (UCIFT).'}
              </p>
            </BlurFade>
          </div>

          <BlurFade immediate delay={0.18}>
            {closed ? (
              <div className="mx-auto max-w-2xl border border-line bg-canvas p-6 sm:p-8 space-y-5">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-brand-soft text-brand border border-brand/25">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-[22px] font-semibold text-ink">
                    Team registrations are now closed
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-muted">
                    The extended registration window closed on{' '}
                    <strong className="text-ink">{EVENT_META.registrationDeadline}, 11:59 PM</strong>.
                    If your team is already registered, use the tracker to view your pass and
                    official WhatsApp group link for Phase 1 updates.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Link
                    href="/track"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-2.5 text-[14.5px] font-medium text-white transition-colors hover:bg-brand-hover"
                  >
                    Track your team pass
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center rounded-md border border-line bg-canvas px-6 py-2.5 text-[14.5px] font-medium text-ink transition-colors hover:bg-subtle"
                  >
                    Back to home
                  </Link>
                </div>
              </div>
            ) : (
              <RegistrationWizard />
            )}
          </BlurFade>
        </div>
      </main>
      <Footer />
    </div>
  );
}
