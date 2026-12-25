'use client';

import React from 'react';
import { BENEFITS } from '@/data/eventData';
import { BlurFade, StaggerGroup, StaggerItem, WordReveal } from './motion';

export function PrizesPerksSection() {
  return (
    <section id="benefits" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="max-w-2xl">
          <BlurFade y={8}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
              Benefits to the Participating Teams
            </p>
          </BlurFade>
          <h2 className="mt-2.5 text-[30px] sm:text-[40px] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
            <WordReveal text="What top teams receive" stagger={0.05} />
          </h2>
        </div>

        <StaggerGroup
          stagger={0.07}
          className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line bg-canvas divide-y sm:divide-y-0 lg:divide-x divide-line"
        >
          {BENEFITS.map((item, idx) => (
            <StaggerItem
              key={item.tier}
              className={`flex flex-col p-5 sm:p-6 transition-colors hover:bg-surface/60 ${
                idx < 2 ? 'sm:max-lg:border-b sm:max-lg:border-line' : ''
              } ${idx % 2 === 1 ? 'sm:max-lg:border-l sm:max-lg:border-line' : ''} ${
                idx === 2 ? 'bg-brand-soft/45' : ''
              }`}
            >
              <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-brand">
                {item.tier}
              </div>
              <h3 className="mt-2.5 text-[18px] font-semibold leading-[1.3] text-ink">
                {item.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.58] text-muted flex-1">
                {item.description}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
