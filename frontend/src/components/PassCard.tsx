'use client';

import React, { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { RegistrationRecord } from '@/lib/api';
import { RguktEmblem } from './RguktEmblem';

interface PassCardProps {
  record: RegistrationRecord;
}

export function PassCard({ record }: PassCardProps) {
  const [copied, setCopied] = useState(false);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(record.registrationId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="border border-line bg-canvas text-ink">
      {/* Top strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-6 py-5 sm:px-8">
        <div className="flex items-center gap-3.5">
          <RguktEmblem size={42} />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
              Team Registration Pass
            </p>
            <h3 className="text-[16px] sm:text-[18px] font-bold tracking-tight text-ink leading-snug">
              30 days Techno-Intellect Challenge
              <span className="block text-[13px] font-semibold text-brand">
                To Empower/Innovate/Create For Frontier Andhra Pradesh
              </span>
            </h3>
          </div>
        </div>
        <span className="inline-flex items-center border border-brand/30 bg-brand-soft px-3 py-1 text-[12px] font-semibold text-brand">
          {record.status}
        </span>
      </div>

      {/* Body grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-line">
        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Registration ID
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[24px] sm:text-[26px] font-bold tracking-tight text-ink tabular-nums">
                {record.registrationId}
              </span>
              <button
                type="button"
                onClick={copyId}
                className="rounded border border-line bg-canvas p-1.5 text-muted transition-colors hover:text-ink print:hidden"
                title="Copy ID"
                aria-label="Copy registration ID"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Team
            </p>
            <p className="mt-1 text-[18px] font-semibold text-ink">{record.teamName}</p>
            <p className="mt-0.5 text-[14px] text-muted">
              {record.institutionName || record.campus}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Team Leader
            </p>
            <p className="mt-1 text-[15px] font-semibold text-ink">
              {record.leader.fullName}
              {record.leader.gender || record.leader.campus ? (
                <span className="ml-2 text-[12px] font-normal text-muted">
                  ({[record.leader.gender, record.leader.campus].filter(Boolean).join(' · ')})
                </span>
              ) : null}
            </p>
            <p className="mt-0.5 text-[14px] text-muted">{record.leader.email}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-line">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                Team Size
              </p>
              <p className="mt-1 text-[15px] font-semibold text-ink tabular-nums">
                {record.teamSize} Members
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                Stage
              </p>
              <p className="mt-1 text-[15px] font-semibold text-ink tabular-nums">
                Phase 0{record.currentPhase}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Roster */}
      <div className="border-t border-line px-6 py-4 sm:px-8 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-brand">
            Registered Roster
          </span>
          <span className="text-[12px] text-muted tabular-nums">
            Registered{' '}
            {new Date(record.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>

        {record.members && record.members.length > 0 && (
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted">
            {record.members.map((m, i) => {
              const meta = [m.gender, m.campus].filter(Boolean).join(' · ');
              return (
                <span key={`${m.fullName}-${i}`}>
                  <span className="text-ink font-medium">{m.fullName}</span>
                  {meta ? ` (${meta})` : ''}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer action */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-6 py-4 sm:px-8 print:hidden">
        <p className="text-[12px] text-muted">
          Keep your Registration ID for Phase 1 updates and check-in.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-md border border-line bg-canvas px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-subtle"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save PDF
        </button>
      </div>
    </div>
  );
}
