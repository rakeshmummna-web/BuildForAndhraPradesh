'use client';

import React from 'react';
import Link from 'next/link';
import { EVENT_META } from '@/data/eventData';
import { RguktEmblem } from './RguktEmblem';

export function Footer() {
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-line">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <RguktEmblem size={36} />
              <div>
                <div className="text-[15.5px] font-semibold text-ink">
                  {EVENT_META.name} – {EVENT_META.edition}
                </div>
                <div className="text-[12px] text-muted">
                  {EVENT_META.universityShort} · {EVENT_META.centreShort}
                </div>
              </div>
            </div>
            <p className="mt-3 max-w-sm text-[13.5px] leading-[1.58] text-muted">
              {EVENT_META.initiative}.
            </p>
            <p className="mt-1.5 text-[12.5px] text-muted">{EVENT_META.venue}</p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink mb-3">
              Sections
            </h4>
            <ul className="space-y-2 text-[13.5px] text-muted">
              <li><Link href="/#guidelines" className="hover:text-ink transition-colors">Guidelines</Link></li>
              <li><Link href="/#phases" className="hover:text-ink transition-colors">Phases</Link></li>
              <li><Link href="/#timeline" className="hover:text-ink transition-colors">Timeline</Link></li>
              <li><Link href="/#benefits" className="hover:text-ink transition-colors">Benefits</Link></li>
              <li><Link href="/#faq" className="hover:text-ink transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink mb-3">
              Participate
            </h4>
            <ul className="space-y-2 text-[13.5px] text-muted">
              <li>
                <Link href="/phase-1" className="hover:text-ink transition-colors">
                  Phase-1 Problem Statement Portal
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-ink transition-colors">
                  {EVENT_META.registrationOpen ? 'Register team (3–5)' : 'Registrations closed'}
                </Link>
              </li>
              <li><Link href="/track" className="hover:text-ink transition-colors">Track registration pass</Link></li>
              <li>
                <a
                  href={EVENT_META.universityWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand transition-colors"
                >
                  rgukt.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12.5px] text-muted">
          <span>
            © 2026 {EVENT_META.name} – {EVENT_META.edition} · {EVENT_META.universityShort}
          </span>
          <span>{EVENT_META.centreShort}, Amaravati Quantum Valley</span>
        </div>
      </div>
    </footer>
  );
}
