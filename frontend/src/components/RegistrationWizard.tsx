'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import { CAMPUS_SELECT_OPTIONS, EVENT_META, YEAR_OPTIONS } from '@/data/eventData';
import {
  checkTeamName,
  MemberPayload,
  RegistrationRecord,
  submitRegistration,
} from '@/lib/api';
import { PassCard } from './PassCard';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'] as const;

const EMPTY_PARTICIPANT = (role: string): MemberPayload => ({
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  campus: '',
  rollNumber: '',
  yearOfStudy: 'E3',
  branch: '',
  role,
});

const STEPS = [
  { id: 1, title: 'Team' },
  { id: 2, title: 'Leader' },
  { id: 3, title: 'Members' },
  { id: 4, title: 'Review' },
];

const inputCls =
  'w-full rounded-md border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-brand';
const labelCls = 'block text-[13px] font-medium text-ink mb-1.5';

function ParticipantFields({
  idPrefix,
  data,
  onChange,
}: {
  idPrefix: string;
  data: MemberPayload;
  onChange: (field: keyof MemberPayload, value: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-fullName`}>
          Full name *
        </label>
        <input
          id={`${idPrefix}-fullName`}
          type="text"
          value={data.fullName}
          onChange={(e) => onChange('fullName', e.target.value)}
          placeholder="Full name"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-email`}>
          Email address *
        </label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          value={data.email}
          onChange={(e) => onChange('email', e.target.value)}
          placeholder="student@rgukt.in"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-phone`}>
          Phone number *
        </label>
        <input
          id={`${idPrefix}-phone`}
          type="tel"
          value={data.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          placeholder="+91 98765 43210"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-gender`}>
          Gender *
        </label>
        <select
          id={`${idPrefix}-gender`}
          value={data.gender}
          onChange={(e) => onChange('gender', e.target.value)}
          className={inputCls}
        >
          <option value="" className="bg-canvas text-muted">
            Select gender
          </option>
          {GENDER_OPTIONS.map((g) => (
            <option key={g} value={g} className="bg-canvas text-ink">
              {g}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-campus`}>
          Campus / college name *
        </label>
        <select
          id={`${idPrefix}-campus`}
          value={data.campus || ''}
          onChange={(e) => onChange('campus', e.target.value)}
          className={inputCls}
        >
          <option value="" className="bg-canvas text-muted">
            Select campus / college
          </option>
          {CAMPUS_SELECT_OPTIONS.map((opt) => (
            <option key={opt} value={opt} className="bg-canvas text-ink">
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-rollNumber`}>
          Roll / ID number
        </label>
        <input
          id={`${idPrefix}-rollNumber`}
          type="text"
          value={data.rollNumber || ''}
          onChange={(e) => onChange('rollNumber', e.target.value)}
          placeholder="e.g. N210142"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-yearOfStudy`}>
          Year of study
        </label>
        <select
          id={`${idPrefix}-yearOfStudy`}
          value={data.yearOfStudy || ''}
          onChange={(e) => onChange('yearOfStudy', e.target.value)}
          className={inputCls}
        >
          {YEAR_OPTIONS.map((y) => (
            <option key={y} value={y} className="bg-canvas text-ink">
              {y}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls} htmlFor={`${idPrefix}-branch`}>
          Branch / department
        </label>
        <input
          id={`${idPrefix}-branch`}
          type="text"
          value={data.branch || ''}
          onChange={(e) => onChange('branch', e.target.value)}
          placeholder="e.g. CSE, ECE, EEE, ME, PUC"
          className={inputCls}
        />
      </div>
    </div>
  );
}

export function RegistrationWizard() {
  const [step, setStep] = useState(1);
  const [teamName, setTeamName] = useState('');
  const [teamNameStatus, setTeamNameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [teamSize, setTeamSize] = useState(3);
  const [campus, setCampus] = useState<string>(CAMPUS_SELECT_OPTIONS[0]);

  const [leader, setLeader] = useState<MemberPayload>(EMPTY_PARTICIPANT('Team Lead'));
  const [members, setMembers] = useState<MemberPayload[]>([
    EMPTY_PARTICIPANT('Member'),
    EMPTY_PARTICIPANT('Member'),
  ]);
  const [agreedToRules, setAgreedToRules] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<RegistrationRecord | null>(null);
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

  useEffect(() => {
    const needed = Math.max(0, teamSize - 1);
    setMembers((prev) => {
      if (prev.length === needed) return prev;
      if (prev.length < needed) {
        return [
          ...prev,
          ...Array.from({ length: needed - prev.length }, () => EMPTY_PARTICIPANT('Member')),
        ];
      }
      return prev.slice(0, needed);
    });
  }, [teamSize]);

  useEffect(() => {
    const trimmed = teamName.trim();
    if (trimmed.length < 2) {
      setTeamNameStatus('idle');
      return;
    }
    const timer = window.setTimeout(() => {
      setTeamNameStatus('checking');
      checkTeamName(trimmed)
        .then((res) => setTeamNameStatus(res.available ? 'available' : 'taken'))
        .catch(() => setTeamNameStatus('idle'));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [teamName]);

  const updateLeader = (field: keyof MemberPayload, value: string) => {
    setLeader((prev) => ({ ...prev, [field]: value }));
  };

  const updateMember = (idx: number, field: keyof MemberPayload, value: string) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  };

  const validateParticipant = (p: MemberPayload, who: string): string | null => {
    if (p.fullName.trim().length < 2) return `Please enter ${who}'s full name.`;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) {
      return `Please enter a valid email address for ${who}.`;
    }
    if (p.phone.trim().length < 8) return `Please enter a valid phone number for ${who}.`;
    if (!p.gender) return `Please select gender for ${who}.`;
    if (!p.campus) return `Please select campus / college name for ${who}.`;
    return null;
  };

  const validateStep = (s: number): string | null => {
    if (s === 1) {
      if (teamName.trim().length < 2) return 'Please enter a team name (at least 2 characters).';
      if (teamNameStatus === 'taken') return 'That team name is already taken. Choose another one.';
    }
    if (s === 2) {
      return validateParticipant(leader, 'the team leader');
    }
    if (s === 3) {
      const seen = new Set<string>([leader.email.trim().toLowerCase()]);
      for (let i = 0; i < members.length; i += 1) {
        const msg = validateParticipant(members[i], `Member ${i + 2}`);
        if (msg) return msg;
        const key = members[i].email.trim().toLowerCase();
        if (seen.has(key)) {
          return `Duplicate email detected (${members[i].email}). Every member needs a unique email.`;
        }
        seen.add(key);
      }
    }
    if (s === 4 && !agreedToRules) {
      return 'Please accept the official guidelines to complete registration.';
    }
    return null;
  };

  const goNext = () => {
    const msg = validateStep(step);
    if (msg) {
      setError(msg);
      return;
    }
    setError(null);
    setStep((s) => Math.min(4, s + 1));
  };

  const goBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    const msg = validateStep(4);
    if (msg) {
      setError(msg);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await submitRegistration({
        teamName: teamName.trim(),
        teamSize,
        campus,
        institutionName: campus,
        leader: {
          ...leader,
          fullName: leader.fullName.trim(),
          email: leader.email.trim().toLowerCase(),
          phone: leader.phone.trim(),
        },
        members: members.map((m) => ({
          ...m,
          fullName: m.fullName.trim(),
          email: m.email.trim().toLowerCase(),
          phone: m.phone.trim(),
        })),
        agreedToRules,
      });
      setResult(res.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the registration server. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="border border-line bg-canvas p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand text-white mb-3">
            <Check className="h-5 w-5" />
          </div>
          <h2 className="text-[26px] font-bold tracking-tight text-ink">
            Registration confirmed
          </h2>
          <p className="mt-1.5 text-[15px] text-muted">
            Team <strong className="text-ink">{result.teamName}</strong> is now registered. Save
            your Registration ID below.
          </p>
        </div>

        <div className="border border-brand/30 bg-brand-soft p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
                Important · Next Step
              </p>
              <h3 className="mt-0.5 text-[18px] font-semibold text-ink">
                Join the official WhatsApp group
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.55] text-ink/85">
                <strong>Note:</strong> Please join this WhatsApp channel for further
                communication and process, and share it with the remaining team members.
              </p>
              <a
                href={EVENT_META.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block break-all text-[13px] font-medium text-brand underline underline-offset-2 hover:text-brand-hover"
              >
                {EVENT_META.whatsappGroupUrl}
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 print:hidden">
            <a
              href={EVENT_META.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-brand-hover"
            >
              Join WhatsApp Group
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={copyWhatsappLink}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-brand/30 bg-canvas px-5 py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-subtle"
            >
              {waCopied ? (
                <>
                  <Check className="h-4 w-4 text-brand" />
                  Link copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy link to share
                </>
              )}
            </button>
          </div>
        </div>

        <PassCard record={result} />

        <div className="flex flex-col sm:flex-row gap-3 print:hidden">
          <Link
            href={`/track?id=${encodeURIComponent(result.registrationId)}`}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-3 text-[15px] font-medium text-white hover:bg-brand-hover"
          >
            View in tracker
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-line bg-canvas px-6 py-3 text-[15px] font-medium text-ink hover:bg-subtle"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Step indicator */}
      <div className="mb-6 grid grid-cols-4 border border-line bg-canvas divide-x divide-line">
        {STEPS.map((s) => {
          const isActive = step === s.id;
          const isDone = step > s.id;
          return (
            <div
              key={s.id}
              className={`px-3 py-2.5 text-left sm:px-4 transition-colors ${
                isActive ? 'bg-brand-soft border-b-2 border-b-brand' : isDone ? 'bg-surface' : ''
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted tabular-nums">
                Step {s.id}
              </div>
              <div
                className={`mt-0.5 truncate text-[13px] font-semibold ${
                  isActive ? 'text-brand' : 'text-ink'
                }`}
              >
                {s.title}
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Panel */}
      <div className="border border-line bg-canvas p-5 sm:p-7 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 1 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-line">
                  <h2 className="text-[22px] font-semibold text-ink">Team registration</h2>
                  <p className="mt-1 text-[14px] text-muted">
                    Eligible for students of RGUKT-AP. Teams must have 3 to 5 students (solo and 2-member teams are not accepted). Inter-campus teams across all RGUKT-AP campuses are encouraged.
                  </p>
                </div>

                <div>
                  <label className={labelCls}>Team size (3 to 5 students) *</label>
                  <div className="grid grid-cols-3 border border-line divide-x divide-line">
                    {[3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setTeamSize(n)}
                        className={`py-3 text-center transition-colors ${
                          teamSize === n
                            ? 'bg-brand text-white'
                            : 'bg-canvas text-ink hover:bg-subtle'
                        }`}
                      >
                        <div className="text-[18px] font-bold tabular-nums">{n}</div>
                        <div className="text-[11px] font-medium opacity-80">Students</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls} htmlFor="teamName">
                      Team name *
                    </label>
                    <input
                      id="teamName"
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="Enter a unique team name"
                      className={inputCls}
                      maxLength={80}
                    />
                    {teamNameStatus === 'checking' && (
                      <p className="mt-1 text-[12px] text-muted">Checking availability…</p>
                    )}
                    {teamNameStatus === 'available' && (
                      <p className="mt-1 text-[12px] text-ink">Available</p>
                    )}
                    {teamNameStatus === 'taken' && (
                      <p className="mt-1 text-[12px] text-brand">Already registered</p>
                    )}
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="campus">
                      Primary RGUKT-AP campus *
                    </label>
                    <select
                      id="campus"
                      value={campus}
                      onChange={(e) => setCampus(e.target.value)}
                      className={inputCls}
                    >
                      {CAMPUS_SELECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-canvas text-ink">
                          {opt}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-[12px] text-muted">
                      Each member can select their own campus in the next steps.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-line">
                  <h2 className="text-[22px] font-semibold text-ink">
                    Team leader details
                  </h2>
                  <p className="mt-1 text-[14px] text-muted">
                    Enter your basic details below. Phase updates will be linked to this email.
                  </p>
                </div>

                <ParticipantFields idPrefix="leader" data={leader} onChange={updateLeader} />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-line">
                  <h2 className="text-[22px] font-semibold text-ink">
                    Team member details ({members.length})
                  </h2>
                  <p className="mt-1 text-[14px] text-muted">
                    Same details required for each additional team member. Inter-campus teammates can choose their own RGUKT-AP campus.
                  </p>
                </div>

                <div className="divide-y divide-line border border-line">
                  {members.map((m, idx) => (
                    <div key={idx} className="p-5 space-y-4">
                      <div className="text-[13px] font-semibold text-brand">
                        Member 0{idx + 2}
                      </div>
                      <ParticipantFields
                        idPrefix={`member-${idx + 2}`}
                        data={m}
                        onChange={(field, value) => updateMember(idx, field, value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-line">
                  <h2 className="text-[22px] font-semibold text-ink">Review &amp; submit</h2>
                  <p className="mt-1 text-[14px] text-muted">
                    Double-check all details before submitting your team registration.
                  </p>
                </div>

                <div className="border border-line bg-surface divide-y divide-line">
                  <div className="p-4 sm:p-5">
                    <div className="text-[19px] font-semibold text-ink">{teamName}</div>
                    <div className="text-[14px] text-muted">
                      {campus} · {teamSize} Students
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                      Roster
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-[14px]">
                      <span className="font-medium text-ink">
                        {leader.fullName}{' '}
                        <span className="text-muted font-normal">
                          (Leader · {leader.gender} · {leader.campus})
                        </span>
                      </span>
                      <span className="text-muted">{leader.email} · {leader.phone}</span>
                    </div>
                    {members.map((m, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row sm:justify-between gap-1 text-[14px]">
                        <span className="text-ink">
                          {m.fullName}{' '}
                          <span className="text-muted">
                            (Member {idx + 2} · {m.gender} · {m.campus})
                          </span>
                        </span>
                        <span className="text-muted">{m.email} · {m.phone}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-3 border border-line bg-canvas p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToRules}
                    onChange={(e) => setAgreedToRules(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#1D4ED8]"
                  />
                  <span className="text-[14px] leading-[1.55] text-muted">
                    I confirm that all team members are students of RGUKT-AP (3 to 5 students),
                    our details are accurate, and we agree to follow the official challenge
                    guidelines.
                  </span>
                </label>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 border border-brand/40 bg-brand-soft px-4 py-3 text-[14px] text-brand">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 pt-5 border-t border-line">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-canvas px-5 py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-subtle"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 rounded-md bg-brand px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-brand-hover"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-md bg-brand px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting…
                </>
              ) : (
                'Submit registration'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
