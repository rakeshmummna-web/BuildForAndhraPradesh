'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  MessageCircle,
  Search,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PassCard } from '@/components/PassCard';
import { EVENT_META } from '@/data/eventData';
import { fetchPhase1Status, lookupRegistration, RegistrationRecord } from '@/lib/api';
import { BlurFade, WordReveal } from '@/components/motion';

function TrackContent() {
  const params = useSearchParams();
  const initialId = params.get('id') || '';
  const [query, setQuery] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<RegistrationRecord | null>(null);
  const [phase1Status, setPhase1Status] = useState<{
    submitted: boolean;
    problemTitle?: string;
    reviewStatus?: string;
  } | null>(null);
  const [waCopied, setWaCopied] = useState(false);

  const copyWhatsappLink = async () => {
    try {
      await navigator.clipboard.writeText(EVENT_META.whatsappGroupUrl);
      setWaCopied(true);
      window.setTimeout(() => setWaCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const runLookup = async (val: string) => {
    const trimmed = val.trim();
    if (trimmed.length < 3) {
      setError('Enter your Registration ID (e.g. BFA-27-1001A) or Team Leader email.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await lookupRegistration(trimmed);
      setRecord(res.data);
      fetchPhase1Status(res.data.registrationId)
        .then((ps) => setPhase1Status(ps.data))
        .catch(() => setPhase1Status(null));
    } catch (err) {
      setRecord(null);
      setPhase1Status(null);
      setError(err instanceof Error ? err.message : 'No matching registration found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) runLookup(initialId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
      <div className="mb-7">
        <BlurFade immediate y={8}>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
            Registration Lookup
          </p>
        </BlurFade>
        <h1 className="mt-2 text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] text-ink">
          <WordReveal text="Track your team pass" immediate stagger={0.055} />
        </h1>
        <BlurFade immediate delay={0.14}>
          <p className="mt-2.5 text-[15px] sm:text-[16px] text-muted">
            Enter your Registration ID or Team Leader email to view your current status.
          </p>
        </BlurFade>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runLookup(query);
        }}
        className="flex flex-col sm:flex-row gap-3 mb-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. BFAP-E1-1234A or leader@rguktn.ac.in"
            className="w-full rounded-md border border-line bg-canvas pl-10 pr-4 py-3 text-[14px] text-ink placeholder:text-muted/70 outline-none focus:border-brand"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-3 text-[14px] font-medium text-white hover:bg-brand-hover disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Lookup pass'}
        </button>
      </form>

      <p className="mb-8 text-[13px] text-muted">
        Enter the Registration ID from your pass or your registered Team Leader email.
      </p>

      {error && (
        <div className="mb-6 flex items-center gap-2.5 border border-brand/40 bg-brand-soft px-4 py-3 text-[14px] text-brand">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {record && (
        <BlurFade immediate y={10}>
          <div className="space-y-6">
            <div className="border border-line bg-canvas p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand border border-brand/25">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
                    Phase-1 Submission · {phase1Status?.submitted ? phase1Status.reviewStatus || 'Submitted' : 'Pending'}
                  </p>
                  <p className="mt-0.5 text-[14px] text-ink font-medium">
                    {phase1Status?.submitted
                      ? phase1Status.problemTitle || 'Problem statement submitted'
                      : 'Submit your real-time problem statement'}
                  </p>
                </div>
              </div>
              <Link
                href={`/phase-1?id=${encodeURIComponent(record.registrationId)}`}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-[13px] font-medium text-white hover:bg-brand-hover whitespace-nowrap"
              >
                {phase1Status?.submitted ? 'View / Edit Phase 1' : 'Submit Phase 1'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="border border-brand/30 bg-brand-soft p-5 space-y-3 print:hidden">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand text-white">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
                    Team Communication
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.55] text-ink/85">
                    <strong>Note:</strong> Please join this WhatsApp channel for further
                    communication and process, and share it with the remaining team members.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={EVENT_META.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-brand-hover"
                >
                  Join WhatsApp Group
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={copyWhatsappLink}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-brand/30 bg-canvas px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-subtle"
                >
                  {waCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-brand" />
                      Link copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy link to share
                    </>
                  )}
                </button>
              </div>
            </div>

            <PassCard record={record} />
          </div>
        </BlurFade>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 bg-surface py-10 sm:py-12">
        <Suspense fallback={<div className="text-center py-20 text-muted">Loading…</div>}>
          <TrackContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
