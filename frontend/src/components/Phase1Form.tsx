'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  LogOut,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { SDG_SELECT_OPTIONS } from '@/data/eventData';
import {
  ChecklistAnswer,
  Phase1Payload,
  Phase1VerifyResponse,
  ProblemStatementRecord,
  submitPhase1Statement,
  verifyPhase1Team,
} from '@/lib/api';

const LIMITS = {
  problemTitle: 20,
  exactProblem: 150,
  whoAreFacing: 100,
  whyImportant: 150,
  personalExperience: 120,
  motivation: 120,
  currentSolutions: 150,
  drawbacks: 150,
  checklist: 80,
} as const;

const CHECKLIST_QUESTIONS: {
  key: 'isRelevant' | 'isTeamPassionate' | 'isPainfulOrDesirable' | 'mattersToMany' | 'notAlreadySolved';
  number: string;
  label: string;
  hint: string;
}[] = [
  {
    key: 'isRelevant',
    number: '08',
    label: 'Is it a relevant problem? (Not one already ‘dying’)',
    hint: 'Explain why this problem is still active, growing, or relevant today.',
  },
  {
    key: 'isTeamPassionate',
    number: '09',
    label: 'Is it one your team feels ‘passionate’ about?',
    hint: 'Briefly explain your team’s interest and commitment to solving it.',
  },
  {
    key: 'isPainfulOrDesirable',
    number: '10',
    label: 'Is it highly painful or highly desirable to solve?',
    hint: 'Describe the urgency, frustration, or value created if solved.',
  },
  {
    key: 'mattersToMany',
    number: '11',
    label: 'Is it one that matters to many people or companies?',
    hint: 'Mention the scale, community size, or organizations affected.',
  },
  {
    key: 'notAlreadySolved',
    number: '12',
    label: 'Is it one that has not been solved many times already? (Has real demand)',
    hint: 'Explain what gap remains and why there is real demand for a new solution.',
  },
];

const EMPTY_CHECKLIST = (): ChecklistAnswer => ({ answer: '', explanation: '' });

const CATEGORY_OPTIONS = ['Software', 'Hardware', 'Hardware & Software'] as const;

const EMPTY_FORM = (registrationId = '', leaderEmail = ''): Phase1Payload => ({
  registrationId,
  leaderEmail,
  problemTitle: '',
  category: '',
  sdgTheme: '',
  exactProblem: '',
  whoAreFacing: '',
  whyImportant: '',
  personalExperienceChoice: '',
  personalExperience: '',
  motivation: '',
  currentSolutions: '',
  drawbacks: '',
  isRelevant: EMPTY_CHECKLIST(),
  isTeamPassionate: EMPTY_CHECKLIST(),
  isPainfulOrDesirable: EMPTY_CHECKLIST(),
  mattersToMany: EMPTY_CHECKLIST(),
  notAlreadySolved: EMPTY_CHECKLIST(),
  originalityConfirmed: false,
});

function countWords(text: string): number {
  const clean = text.trim();
  if (!clean) return 0;
  return clean.split(/\s+/).length;
}

const inputCls =
  'w-full rounded-md border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-brand';
const textareaCls =
  'w-full rounded-md border border-line bg-canvas px-3.5 py-2.5 text-[14px] leading-[1.55] text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-brand resize-y';

function WordCountBadge({ text, max }: { text: string; max: number }) {
  const count = countWords(text);
  const over = count > max;
  const near = !over && count >= Math.floor(max * 0.85);
  return (
    <span
      className={`text-[11.5px] font-medium tabular-nums ${
        over ? 'text-red-600 dark:text-red-400 font-semibold' : near ? 'text-brand' : 'text-muted'
      }`}
    >
      {count} / {max} words
    </span>
  );
}

function YesNoToggle({
  value,
  onChange,
  name,
}: {
  value: 'Yes' | 'No' | '';
  onChange: (val: 'Yes' | 'No') => void;
  name: string;
}) {
  return (
    <div className="inline-flex rounded-md border border-line bg-canvas p-0.5 gap-0.5">
      {(['Yes', 'No'] as const).map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={active}
            aria-label={`${name}: ${opt}`}
            onClick={() => onChange(opt)}
            className={`rounded px-4 py-1.5 text-[13px] font-semibold transition-colors ${
              active
                ? 'bg-brand text-white'
                : 'text-muted hover:text-ink hover:bg-subtle'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

export function Phase1Form({ initialId = '' }: { initialId?: string }) {
  const [regIdInput, setRegIdInput] = useState(initialId.toUpperCase());
  const [emailInput, setEmailInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const [teamData, setTeamData] = useState<Phase1VerifyResponse['team'] | null>(null);
  const [form, setForm] = useState<Phase1Payload>(EMPTY_FORM());
  const [savedRecord, setSavedRecord] = useState<ProblemStatementRecord | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = regIdInput.trim().toUpperCase();
    const email = emailInput.trim().toLowerCase();
    if (id.length < 4) {
      setVerifyError('Please enter your Registration ID (e.g. BFAP-E1-1234A).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setVerifyError('Please enter a valid registered Team Leader email address.');
      return;
    }

    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await verifyPhase1Team(id, email);
      const { team, submission } = res.data;
      setTeamData(team);
      if (submission) {
        setSavedRecord(submission);
        setForm({
          registrationId: team.registrationId,
          leaderEmail: email,
          problemTitle: submission.problemTitle || '',
          category: submission.category || '',
          sdgTheme: submission.sdgTheme || '',
          exactProblem: submission.exactProblem || '',
          whoAreFacing: submission.whoAreFacing || '',
          whyImportant: submission.whyImportant || '',
          personalExperienceChoice: submission.personalExperienceChoice || '',
          personalExperience: submission.personalExperience || '',
          motivation: submission.motivation || '',
          currentSolutions: submission.currentSolutions || '',
          drawbacks: submission.drawbacks || '',
          isRelevant: submission.isRelevant || EMPTY_CHECKLIST(),
          isTeamPassionate: submission.isTeamPassionate || EMPTY_CHECKLIST(),
          isPainfulOrDesirable: submission.isPainfulOrDesirable || EMPTY_CHECKLIST(),
          mattersToMany: submission.mattersToMany || EMPTY_CHECKLIST(),
          notAlreadySolved: submission.notAlreadySolved || EMPTY_CHECKLIST(),
          originalityConfirmed: Boolean(submission.originalityConfirmed),
        });
        setShowReceipt(true);
      } else {
        setSavedRecord(null);
        setForm(EMPTY_FORM(team.registrationId, email));
        setShowReceipt(false);
      }
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const handleLogout = () => {
    setTeamData(null);
    setSavedRecord(null);
    setShowReceipt(false);
    setFormError(null);
    setForm(EMPTY_FORM());
  };

  const setField = <K extends keyof Phase1Payload>(key: K, value: Phase1Payload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setChecklist = (
    key: 'isRelevant' | 'isTeamPassionate' | 'isPainfulOrDesirable' | 'mattersToMany' | 'notAlreadySolved',
    patch: Partial<ChecklistAnswer>
  ) => {
    setForm((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  };

  const validateForm = (): string | null => {
    if (!form.problemTitle.trim()) return 'Please enter a concise Problem Title.';
    if (countWords(form.problemTitle) > LIMITS.problemTitle) {
      return `Problem Title must be ${LIMITS.problemTitle} words or fewer.`;
    }
    if (!form.category) {
      return 'Please select whether your problem statement is Software, Hardware, or Hardware & Software.';
    }
    if (!form.sdgTheme) return 'Please select a primary UN Sustainable Development Goal theme.';

    const requiredTextChecks: [string, string, number][] = [
      ['What is the exact problem', form.exactProblem, LIMITS.exactProblem],
      ['Who are facing it', form.whoAreFacing, LIMITS.whoAreFacing],
      ['Why is it important to solve', form.whyImportant, LIMITS.whyImportant],
    ];
    for (const [label, val, max] of requiredTextChecks) {
      if (!val.trim()) return `Please fill in "${label}".`;
      if (countWords(val) > max) return `"${label}" must be ${max} words or fewer.`;
    }

    if (!form.personalExperienceChoice) {
      return 'Please select Yes or No for "Have you / relatives faced this problem".';
    }
    if (!form.personalExperience.trim()) {
      return 'Please explain your answer for "Have you / relatives faced this problem".';
    }
    if (countWords(form.personalExperience) > LIMITS.personalExperience) {
      return `"Have you / relatives faced this problem" must be ${LIMITS.personalExperience} words or fewer.`;
    }

    if (!form.motivation.trim()) {
      return 'Please fill in "What motivated you to choose this problem".';
    }
    if (countWords(form.motivation) > LIMITS.motivation) {
      return `"What motivated you to choose this problem" must be ${LIMITS.motivation} words or fewer.`;
    }

    if (!form.currentSolutions.trim()) {
      return 'Please fill in "Current solutions to this problem".';
    }
    if (countWords(form.currentSolutions) > LIMITS.currentSolutions) {
      return `"Current solutions to this problem" must be ${LIMITS.currentSolutions} words or fewer.`;
    }

    if (form.drawbacks.trim() && countWords(form.drawbacks) > LIMITS.drawbacks) {
      return `"Drawbacks in current solutions" must be ${LIMITS.drawbacks} words or fewer.`;
    }

    for (const q of CHECKLIST_QUESTIONS) {
      const item = form[q.key];
      if (!item.answer) return `Please select Yes or No for Q${q.number}: "${q.label}".`;
      if (!item.explanation.trim()) {
        return `Please add a short justification for Q${q.number}: "${q.label}".`;
      }
      if (countWords(item.explanation) > LIMITS.checklist) {
        return `Q${q.number} justification must be ${LIMITS.checklist} words or fewer.`;
      }
    }

    if (!form.originalityConfirmed) {
      return 'Please confirm that your problem statement is original and not AI-generated.';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await submitPhase1Statement(form);
      setSavedRecord(res.data);
      setShowReceipt(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (submitErr) {
      setFormError(
        submitErr instanceof Error
          ? submitErr.message
          : 'Could not submit your problem statement. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==================== STEP 1: TEAM LEADER VERIFICATION ====================
  if (!teamData) {
    return (
      <div className="mx-auto max-w-xl border border-line bg-canvas p-6 sm:p-8">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand-soft text-brand border border-brand/25 mb-4">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h2 className="text-[22px] font-bold tracking-tight text-ink">
          Verify your registered team
        </h2>
        <p className="mt-1.5 text-[14px] leading-[1.6] text-muted">
          Enter your Team <strong className="text-ink">Registration ID</strong> and registered{' '}
          <strong className="text-ink">Team Leader Email</strong> to access the Phase-1 Problem
          Statement form.
        </p>

        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          <div>
            <label htmlFor="phase1-regId" className="block text-[13px] font-medium text-ink mb-1.5">
              Registration ID *
            </label>
            <input
              id="phase1-regId"
              type="text"
              value={regIdInput}
              onChange={(e) => setRegIdInput(e.target.value.toUpperCase())}
              placeholder="e.g. BFAP-E1-1234A"
              className={`${inputCls} font-mono uppercase`}
            />
          </div>

          <div>
            <label htmlFor="phase1-email" className="block text-[13px] font-medium text-ink mb-1.5">
              Registered Team Leader Email *
            </label>
            <input
              id="phase1-email"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="leader@rgukt.in"
              className={inputCls}
            />
          </div>

          {verifyError && (
            <div className="flex items-start gap-2.5 border border-brand/40 bg-brand-soft px-4 py-3 text-[13.5px] text-brand">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{verifyError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={verifying}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand px-6 py-3 text-[14.5px] font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
          >
            {verifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying team…
              </>
            ) : (
              <>
                Continue to Phase-1 form
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 pt-4 border-t border-line text-[12.5px] text-muted">
          Forgot your Registration ID?{' '}
          <Link href="/track" className="font-medium text-brand hover:underline">
            Look it up on the tracker page
          </Link>{' '}
          using your Team Leader email.
        </p>
      </div>
    );
  }

  // ==================== STEP 3: SUBMISSION RECEIPT ====================
  if (showReceipt && savedRecord) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="border border-brand/30 bg-brand-soft p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand text-white">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
                Phase-1 Submission Recorded · Rev {savedRecord.revisionCount || 1}
              </p>
              <h2 className="mt-0.5 text-[22px] font-bold text-ink">
                Problem statement submitted
              </h2>
              <p className="mt-1 text-[13.5px] text-ink/80">
                Team <strong>{savedRecord.teamName}</strong> ({savedRecord.registrationId}) ·{' '}
                Status: <strong>{savedRecord.reviewStatus}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => setShowReceipt(false)}
              className="inline-flex items-center gap-1.5 rounded-md border border-brand/30 bg-canvas px-4 py-2 text-[13px] font-medium text-ink hover:bg-subtle"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit submission
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-4 py-2 text-[13px] font-medium text-ink hover:bg-subtle"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        <div className="border border-line bg-canvas divide-y divide-line">
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
                {savedRecord.sdgTheme}
              </p>
              {savedRecord.category ? (
                <span className="rounded border border-brand/30 bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                  {savedRecord.category}
                </span>
              ) : null}
            </div>
            <h3 className="mt-1 text-[20px] font-bold text-ink">{savedRecord.problemTitle}</h3>
            <p className="mt-1 text-[12.5px] text-muted">
              Submitted{' '}
              {new Date(savedRecord.submittedAt).toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
              {savedRecord.updatedAt && savedRecord.revisionCount && savedRecord.revisionCount > 1
                ? ` · Last updated ${new Date(savedRecord.updatedAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </p>
          </div>

          {[
            ['01 · Exact problem', savedRecord.exactProblem],
            ['02 · Who are facing it', savedRecord.whoAreFacing],
            ['03 · Why is it important to solve', savedRecord.whyImportant],
            [
              `04 · Faced personally / relatives (${savedRecord.personalExperienceChoice})`,
              savedRecord.personalExperience,
            ],
            ['05 · Motivation to choose this problem', savedRecord.motivation],
            ['06 · Current solutions', savedRecord.currentSolutions],
            ['07 · Drawbacks in current solutions', savedRecord.drawbacks || 'Not provided'],
          ].map(([label, val]) => (
            <div key={label} className="p-5 sm:p-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-muted">
                {label}
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-[14px] leading-[1.6] text-ink">
                {val}
              </p>
            </div>
          ))}

          <div className="p-5 sm:p-6 space-y-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-brand">
              Problem Validation Checklist
            </p>
            {CHECKLIST_QUESTIONS.map((q) => {
              const item = savedRecord[q.key];
              return (
                <div key={q.key} className="border-t border-line pt-3 first:border-t-0 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-ink">
                      {q.number}. {q.label}
                    </span>
                    <span className="rounded border border-brand/30 bg-brand-soft px-2.5 py-0.5 text-[11.5px] font-semibold text-brand">
                      {item?.answer}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-[13.5px] text-muted leading-[1.55]">
                    {item?.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-4 py-2 text-[13px] font-medium text-muted hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" />
            Switch team
          </button>
          <Link
            href={`/track?id=${encodeURIComponent(savedRecord.registrationId)}`}
            className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-[14px] font-medium text-white hover:bg-brand-hover"
          >
            View team pass
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  // ==================== STEP 2: FULL PHASE-1 PROBLEM STATEMENT FORM ====================
  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      {/* Verified team strip */}
      <div className="border border-line bg-canvas p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand text-white">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <p className="font-mono text-[11.5px] font-semibold text-brand">
              {teamData.registrationId} · {teamData.campus} · {teamData.teamSize} Students
            </p>
            <p className="text-[16px] font-bold text-ink">{teamData.teamName}</p>
            <p className="text-[12.5px] text-muted">
              Leader: {teamData.leader.fullName} ({teamData.leader.email})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-3 py-1.5 text-[12.5px] font-medium text-muted hover:text-ink"
        >
          <LogOut className="h-3.5 w-3.5" />
          Switch team
        </button>
      </div>

      {/* Overview */}
      <div className="border border-line bg-canvas p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-line">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
            Overview
          </p>
          <h2 className="mt-0.5 text-[19px] font-semibold text-ink">
            Problem summary &amp; theme
          </h2>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ps-title" className="text-[13.5px] font-medium text-ink">
              Problem Title *
            </label>
            <WordCountBadge text={form.problemTitle} max={LIMITS.problemTitle} />
          </div>
          <input
            id="ps-title"
            type="text"
            value={form.problemTitle}
            onChange={(e) => setField('problemTitle', e.target.value)}
            placeholder="Give your problem statement a clear, short title"
            className={inputCls}
            maxLength={160}
          />
        </div>

        <div>
          <label className="block text-[13.5px] font-medium text-ink mb-1.5">
            Category (Software / Hardware) *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-line divide-y sm:divide-y-0 sm:divide-x divide-line">
            {CATEGORY_OPTIONS.map((opt) => {
              const active = form.category === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setField('category', opt)}
                  className={`py-2.5 px-3 text-[13.5px] font-semibold transition-colors ${
                    active
                      ? 'bg-brand text-white'
                      : 'bg-canvas text-ink hover:bg-subtle'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="ps-sdg" className="block text-[13.5px] font-medium text-ink mb-1.5">
            Primary UN Sustainable Development Goal (SDG) *
          </label>
          <select
            id="ps-sdg"
            value={form.sdgTheme}
            onChange={(e) => setField('sdgTheme', e.target.value)}
            className={inputCls}
          >
            <option value="">Select the closest UN SDG theme</option>
            {SDG_SELECT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Section A: Problem Definition */}
      <div className="border border-line bg-canvas p-5 sm:p-6 space-y-5">
        <div className="pb-3 border-b border-line">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
            Section A
          </p>
          <h2 className="mt-0.5 text-[19px] font-semibold text-ink">
            Problem definition
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Be clear, specific, and original. Stay within the word limit for each response.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ps-exact" className="text-[13.5px] font-medium text-ink">
              01. What is the exact problem? *
            </label>
            <WordCountBadge text={form.exactProblem} max={LIMITS.exactProblem} />
          </div>
          <textarea
            id="ps-exact"
            rows={4}
            value={form.exactProblem}
            onChange={(e) => setField('exactProblem', e.target.value)}
            placeholder="Describe the real-time problem clearly — what happens, where, and how often."
            className={textareaCls}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ps-who" className="text-[13.5px] font-medium text-ink">
              02. Who are facing it? *
            </label>
            <WordCountBadge text={form.whoAreFacing} max={LIMITS.whoAreFacing} />
          </div>
          <textarea
            id="ps-who"
            rows={3}
            value={form.whoAreFacing}
            onChange={(e) => setField('whoAreFacing', e.target.value)}
            placeholder="Specify the target group, community, students, farmers, patients, or organizations."
            className={textareaCls}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ps-why" className="text-[13.5px] font-medium text-ink">
              03. Why is it important to solve? *
            </label>
            <WordCountBadge text={form.whyImportant} max={LIMITS.whyImportant} />
          </div>
          <textarea
            id="ps-why"
            rows={3}
            value={form.whyImportant}
            onChange={(e) => setField('whyImportant', e.target.value)}
            placeholder="Explain the social, economic, environmental, or operational impact of solving this."
            className={textareaCls}
          />
        </div>

        <div className="space-y-2.5 border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="ps-exp" className="text-[13.5px] font-medium text-ink">
              04. Have you / relatives faced this problem? *
            </label>
            <YesNoToggle
              name="Personal or relatives experience"
              value={form.personalExperienceChoice}
              onChange={(val) => setField('personalExperienceChoice', val)}
            />
          </div>
          <div className="flex justify-end">
            <WordCountBadge text={form.personalExperience} max={LIMITS.personalExperience} />
          </div>
          <textarea
            id="ps-exp"
            rows={3}
            value={form.personalExperience}
            onChange={(e) => setField('personalExperience', e.target.value)}
            placeholder="If yes, briefly share your personal or family experience. If no, mention how you observed or validated it."
            className={textareaCls}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ps-motivation" className="text-[13.5px] font-medium text-ink">
              05. What motivated you to choose this problem? *
            </label>
            <WordCountBadge text={form.motivation} max={LIMITS.motivation} />
          </div>
          <textarea
            id="ps-motivation"
            rows={3}
            value={form.motivation}
            onChange={(e) => setField('motivation', e.target.value)}
            placeholder="Share why your team selected this specific problem."
            className={textareaCls}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ps-current" className="text-[13.5px] font-medium text-ink">
              06. Current solutions to this problem *
            </label>
            <WordCountBadge text={form.currentSolutions} max={LIMITS.currentSolutions} />
          </div>
          <textarea
            id="ps-current"
            rows={3}
            value={form.currentSolutions}
            onChange={(e) => setField('currentSolutions', e.target.value)}
            placeholder="List existing apps, manual processes, tools, or workarounds people currently use (or write 'None' if none exist)."
            className={textareaCls}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ps-drawbacks" className="text-[13.5px] font-medium text-ink">
              07. Drawbacks in current solutions (if exists)
            </label>
            <WordCountBadge text={form.drawbacks} max={LIMITS.drawbacks} />
          </div>
          <textarea
            id="ps-drawbacks"
            rows={3}
            value={form.drawbacks}
            onChange={(e) => setField('drawbacks', e.target.value)}
            placeholder="Explain limitations such as high cost, poor accessibility, low accuracy, manual effort, etc."
            className={textareaCls}
          />
        </div>
      </div>

      {/* Section B: Validation Checklist */}
      <div className="border border-line bg-canvas p-5 sm:p-6 space-y-5">
        <div className="pb-3 border-b border-line">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
            Section B · Self-Validation Criteria
          </p>
          <h2 className="mt-0.5 text-[19px] font-semibold text-ink">
            Problem strength checklist
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Select Yes or No and provide a concise justification (up to {LIMITS.checklist} words
            each).
          </p>
        </div>

        {CHECKLIST_QUESTIONS.map((q) => {
          const item = form[q.key];
          return (
            <div key={q.key} className="border border-line bg-surface p-4 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label htmlFor={`ps-${q.key}`} className="text-[13.5px] font-semibold text-ink">
                  {q.number}. {q.label} *
                </label>
                <YesNoToggle
                  name={q.label}
                  value={item.answer}
                  onChange={(val) => setChecklist(q.key, { answer: val })}
                />
              </div>
              <div className="flex justify-end">
                <WordCountBadge text={item.explanation} max={LIMITS.checklist} />
              </div>
              <textarea
                id={`ps-${q.key}`}
                rows={2}
                value={item.explanation}
                onChange={(e) => setChecklist(q.key, { explanation: e.target.value })}
                placeholder={q.hint}
                className={textareaCls}
              />
            </div>
          );
        })}
      </div>

      {/* Originality Confirmation */}
      <label className="flex items-start gap-3 border border-line bg-canvas p-4 sm:p-5 cursor-pointer">
        <input
          type="checkbox"
          checked={form.originalityConfirmed}
          onChange={(e) => setField('originalityConfirmed', e.target.checked)}
          className="mt-1 h-4 w-4 accent-[#1D4ED8]"
        />
        <span className="text-[13.5px] leading-[1.6] text-muted">
          <strong className="text-ink">Originality Declaration:</strong> We confirm this problem
          statement is our team’s original work and is not AI-generated. We understand AI-content
          detection checks will be conducted during evaluation.
        </span>
      </label>

      {formError && (
        <div className="flex items-start gap-2.5 border border-brand/40 bg-brand-soft px-4 py-3 text-[14px] text-brand">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pb-4">
        {savedRecord ? (
          <button
            type="button"
            onClick={() => setShowReceipt(true)}
            className="inline-flex items-center justify-center rounded-md border border-line bg-canvas px-5 py-2.5 text-[14px] font-medium text-ink hover:bg-subtle"
          >
            Cancel edits
          </button>
        ) : (
          <span className="text-[12.5px] text-muted">
            You can update your submission later with your Registration ID &amp; Leader Email.
          </span>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-7 py-3 text-[15px] font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              {savedRecord ? 'Update problem statement' : 'Submit Phase-1 problem statement'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
