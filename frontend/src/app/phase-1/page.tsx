'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Phase1Form } from '@/components/Phase1Form';
import { BlurFade, WordReveal } from '@/components/motion';

function Phase1Content() {
  const params = useSearchParams();
  const initialId = params.get('id') || '';

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto mb-7">
        <BlurFade immediate y={8}>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
            Phase 1 · Real-Time Problem Identification · Submission Date: 02-01-2027
          </p>
        </BlurFade>
        <h1 className="mt-2 text-[30px] sm:text-[40px] font-bold tracking-[-0.03em] text-ink">
          <WordReveal text="Phase-1 Problem Statement Portal" immediate stagger={0.045} />
        </h1>
        <BlurFade immediate delay={0.14}>
          <p className="mt-2.5 text-[15px] sm:text-[16px] leading-[1.6] text-muted">
            Registered RGUKT-AP teams: verify your team below and submit your real-time problem
            statement aligned with the UN Sustainable Development Goals.
          </p>
        </BlurFade>
      </div>

      <BlurFade immediate delay={0.18}>
        <Phase1Form initialId={initialId} />
      </BlurFade>
    </div>
  );
}

export default function Phase1Page() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 bg-surface py-10 sm:py-12">
        <Suspense fallback={<div className="text-center py-20 text-muted">Loading…</div>}>
          <Phase1Content />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
