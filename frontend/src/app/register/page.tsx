'use client';

import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { RegistrationWizard } from '@/components/RegistrationWizard';
import { BlurFade, WordReveal } from '@/components/motion';

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 bg-surface py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto mb-7">
            <BlurFade immediate y={8}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
                RGUKT-AP Students · Up to 5 Students · Last Date: 28-12-2026
              </p>
            </BlurFade>
            <h1 className="mt-2 text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] text-ink">
              <WordReveal text="Register your team" immediate stagger={0.06} />
            </h1>
            <BlurFade immediate delay={0.14}>
              <p className="mt-2.5 text-[15px] sm:text-[16px] leading-[1.6] text-muted">
                Register your team for the 30 days Techno-Intellect Challenge To
                Empower/Innovate/Create For Frontier Andhra Pradesh (UCIFT).
              </p>
            </BlurFade>
          </div>

          <BlurFade immediate delay={0.18}>
            <RegistrationWizard />
          </BlurFade>
        </div>
      </main>
      <Footer />
    </div>
  );
}
