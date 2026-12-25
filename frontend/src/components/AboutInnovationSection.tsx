'use client';

import React from 'react';
import Image from 'next/image';
import { GUIDELINES, EVENT_META } from '@/data/eventData';
import { BlurFade, StaggerGroup, StaggerItem, WordReveal } from './motion';

export function AboutInnovationSection() {
  return (
    <section id="guidelines" className="border-b border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <BlurFade y={8}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
                Official Guidelines
              </p>
            </BlurFade>
            <h2 className="mt-2.5 text-[30px] sm:text-[36px] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
              <WordReveal text="Rules, eligibility & themes" stagger={0.045} />
            </h2>
            <BlurFade delay={0.12}>
              <p className="mt-3 text-[15px] leading-[1.6] text-muted">
                {EVENT_META.themeHeadline} — {EVENT_META.themeDetail}.
              </p>
            </BlurFade>
          </div>

          <StaggerGroup className="lg:col-span-7 divide-y divide-line border-y border-line">
            {GUIDELINES.map((item) => (
              <StaggerItem key={item.index} className="grid grid-cols-12 gap-4 py-4 sm:py-5">
                <div className="col-span-2 sm:col-span-1 text-[13px] font-semibold text-brand tabular-nums pt-0.5">
                  {item.index}
                </div>
                <div className="col-span-10 sm:col-span-11">
                  <h3 className="text-[15.5px] font-semibold text-ink">{item.label}</h3>
                  <p className="mt-1 text-[14.5px] leading-[1.58] text-muted">{item.text}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        {/* UN Sustainable Development Goals Official Graphic */}
        <div className="mt-7 sm:mt-8">
          <BlurFade>
            <div className="pb-4 border-b border-line">
              <h3 className="text-[19px] font-semibold text-ink">
                Themes: {EVENT_META.themeHeadline}
              </h3>
              <p className="mt-0.5 text-[14px] text-muted">
                {EVENT_META.themeDetail}.
              </p>
            </div>
          </BlurFade>

          <BlurFade delay={0.1} className="mt-4">
            <div className="overflow-hidden rounded-lg border border-line bg-white p-2 sm:p-4">
              <div className="relative mx-auto w-full max-w-4xl">
                <Image
                  src="/images/un-sdgs.jpg"
                  alt="The 17 United Nations Sustainable Development Goals for Sustainable Development"
                  width={1024}
                  height={820}
                  className="h-auto w-full object-contain"
                  sizes="(max-width: 768px) 100vw, 896px"
                />
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
