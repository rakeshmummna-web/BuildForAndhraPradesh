'use client';

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { PHASES } from '@/data/eventData';
import { BlurFade, StaggerGroup, StaggerItem, WordReveal } from './motion';

export function PhasesSection() {
  return (
    <section id="phases" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="max-w-2xl">
          <BlurFade y={8}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
              Evaluation Stages
            </p>
          </BlurFade>
          <h2 className="mt-2.5 text-[30px] sm:text-[40px] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
            <WordReveal text="Four phases to the Grand Finale" stagger={0.045} />
          </h2>
          <BlurFade delay={0.12}>
            <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-muted">
              Evaluations through Phase-3 take place at respective RGUKT campuses. Phase-4 will be
              conducted at a common location (to be informed later).
            </p>
          </BlurFade>
        </div>

        <StaggerGroup
          stagger={0.07}
          className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line bg-canvas divide-y sm:divide-y-0 lg:divide-x divide-line"
        >
          {PHASES.map((phase, idx) => (
            <StaggerItem
              key={phase.number}
              className={`group flex flex-col p-5 sm:p-6 transition-colors hover:bg-surface/70 ${
                idx < 2 ? 'sm:max-lg:border-b sm:max-lg:border-line' : ''
              } ${idx % 2 === 1 ? 'sm:max-lg:border-l sm:max-lg:border-line' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[28px] font-bold leading-none tracking-tight text-ink tabular-nums transition-colors group-hover:text-brand">
                  0{phase.number}
                </span>
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-brand">
                  {phase.stage}
                </span>
              </div>

              <h3 className="mt-4 text-[18px] font-semibold text-ink">{phase.title}</h3>
              <p className="mt-1.5 text-[14.5px] leading-[1.55] text-muted flex-1">
                {phase.focus}
              </p>

              <div className="mt-5 pt-4 border-t border-line space-y-2 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Calendar className="h-3.5 w-3.5 text-brand" />
                    Evaluation
                  </span>
                  <span className="font-semibold text-ink tabular-nums">{phase.evaluationDate}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted pl-5">Results</span>
                  <span className="font-medium text-ink tabular-nums">{phase.resultsDate}</span>
                </div>
                <div className="flex items-start gap-1.5 pt-1 text-[12px] text-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{phase.venue}</span>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
