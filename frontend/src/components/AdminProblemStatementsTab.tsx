'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  RefreshCw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { CAMPUS_SELECT_OPTIONS, SDG_SELECT_OPTIONS } from '@/data/eventData';
import {
  deleteAdminProblemStatement,
  fetchAdminProblemStatements,
  getAdminProblemStatementsExportUrl,
  ProblemStatementRecord,
  updateAdminProblemStatement,
} from '@/lib/api';

const REVIEW_STATUS_OPTIONS = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Not Shortlisted',
] as const;

const CHECKLIST_LABELS: {
  key: 'isRelevant' | 'isTeamPassionate' | 'isPainfulOrDesirable' | 'mattersToMany' | 'notAlreadySolved';
  label: string;
}[] = [
  { key: 'isRelevant', label: '08. Is it a relevant problem? (Not already dying)' },
  { key: 'isTeamPassionate', label: '09. Is it one your team feels passionate about?' },
  { key: 'isPainfulOrDesirable', label: '10. Is it highly painful or highly desirable to solve?' },
  { key: 'mattersToMany', label: '11. Is it one that matters to many people or companies?' },
  { key: 'notAlreadySolved', label: '12. Has it not been solved many times already? (Real demand)' },
];

export function AdminProblemStatementsTab({ adminKey }: { adminKey: string }) {
  const [items, setItems] = useState<ProblemStatementRecord[]>([]);
  const [analytics, setAnalytics] = useState<{
    totalRegistered: number;
    totalSubmitted: number;
    pendingCount: number;
    byCampus: { campus: string; count: number }[];
    byReviewStatus: { status: string; count: number }[];
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [campusFilter, setCampusFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sdgFilter, setSdgFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const [drafts, setDrafts] = useState<
    Record<string, { reviewStatus: string; score: string; reviewerNotes: string }>
  >({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminProblemStatements(adminKey, {
        campus: campusFilter,
        reviewStatus: statusFilter,
        sdg: sdgFilter,
        category: categoryFilter,
        search,
      });
      setItems(res.data.items);
      setAnalytics(res.data.analytics);
      const nextDrafts: Record<string, { reviewStatus: string; score: string; reviewerNotes: string }> = {};
      for (const item of res.data.items) {
        if (item._id) {
          nextDrafts[item._id] = {
            reviewStatus: item.reviewStatus,
            score: item.score !== null && item.score !== undefined ? String(item.score) : '',
            reviewerNotes: item.reviewerNotes || '',
          };
        }
      }
      setDrafts(nextDrafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load problem statements.');
    } finally {
      setLoading(false);
    }
  }, [adminKey, campusFilter, statusFilter, sdgFilter, categoryFilter, search]);

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey]);

  const handleSaveReview = async (record: ProblemStatementRecord) => {
    if (!record._id) return;
    const draft = drafts[record._id];
    if (!draft) return;

    const scoreVal = draft.score.trim() === '' ? null : Number(draft.score);
    if (scoreVal !== null && (Number.isNaN(scoreVal) || scoreVal < 0 || scoreVal > 100)) {
      setError('Score must be between 0 and 100.');
      return;
    }

    setBusyId(record._id);
    setError(null);
    try {
      const res = await updateAdminProblemStatement(adminKey, record._id, {
        reviewStatus: draft.reviewStatus,
        score: scoreVal,
        reviewerNotes: draft.reviewerNotes,
      });
      setItems((prev) => prev.map((it) => (it._id === record._id ? res.data : it)));
      void loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save review.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record: ProblemStatementRecord) => {
    if (!record._id) return;
    const ok = window.confirm(
      `Delete Phase-1 Problem Statement for "${record.teamName}" (${record.registrationId})?`
    );
    if (!ok) return;
    setBusyId(record._id);
    setError(null);
    try {
      await deleteAdminProblemStatement(adminKey, record._id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const pct =
    analytics && analytics.totalRegistered > 0
      ? Math.round((analytics.totalSubmitted / analytics.totalRegistered) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-muted">
          Review, score, shortlist, and export Phase-1 problem statements submitted by teams.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border border-line bg-canvas px-4 py-2 text-[13px] font-medium text-ink hover:bg-subtle disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href={getAdminProblemStatementsExportUrl(adminKey)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-[13px] font-medium text-white hover:bg-brand-hover"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {/* Analytics strip */}
      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line bg-canvas divide-y sm:divide-y-0 sm:divide-x divide-line">
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Submitted
            </p>
            <p className="mt-1 text-[28px] font-bold text-ink tabular-nums">
              {analytics.totalSubmitted}{' '}
              <span className="text-[15px] font-medium text-muted">/ {analytics.totalRegistered}</span>
            </p>
            <p className="mt-0.5 text-[12px] text-brand font-medium tabular-nums">
              {pct}% completed
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Pending Teams
            </p>
            <p className="mt-1 text-[28px] font-bold text-ink tabular-nums">
              {analytics.pendingCount}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              By Campus
            </p>
            <div className="mt-1.5 space-y-1 text-[13px]">
              {analytics.byCampus.length === 0 ? (
                <span className="text-muted">No submissions yet</span>
              ) : (
                analytics.byCampus.map((c) => (
                  <div key={c.campus} className="flex justify-between gap-2">
                    <span className="text-muted truncate">{c.campus}</span>
                    <span className="font-semibold text-ink tabular-nums">{c.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              By Review Status
            </p>
            <div className="mt-1.5 space-y-1 text-[13px]">
              {analytics.byReviewStatus.length === 0 ? (
                <span className="text-muted">No data</span>
              ) : (
                analytics.byReviewStatus.map((s) => (
                  <div key={s.status} className="flex justify-between gap-2">
                    <span className="text-muted truncate">{s.status}</span>
                    <span className="font-semibold text-ink tabular-nums">{s.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void loadData();
        }}
        className="border border-line bg-canvas p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3"
      >
        <div className="relative lg:col-span-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, team, leader, title"
            className="w-full rounded-md border border-line bg-canvas pl-9 pr-3 py-2 text-[13px] text-ink placeholder:text-muted/70 outline-none focus:border-brand"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="lg:col-span-2 rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
        >
          <option value="ALL">All categories</option>
          <option value="Software">Software</option>
          <option value="Hardware">Hardware</option>
          <option value="Hardware & Software">Hardware &amp; Software</option>
        </select>
        <select
          value={campusFilter}
          onChange={(e) => setCampusFilter(e.target.value)}
          className="lg:col-span-2 rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
        >
          <option value="ALL">All campuses</option>
          {CAMPUS_SELECT_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="lg:col-span-2 rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
        >
          <option value="ALL">All statuses</option>
          {REVIEW_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={sdgFilter}
          onChange={(e) => setSdgFilter(e.target.value)}
          className="lg:col-span-2 rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
        >
          <option value="ALL">All SDG themes</option>
          {SDG_SELECT_OPTIONS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="lg:col-span-1 rounded-md bg-brand px-4 py-2 text-[13px] font-medium text-white hover:bg-brand-hover"
        >
          Filter
        </button>
      </form>

      {error && (
        <div className="flex items-start gap-2.5 border border-brand/40 bg-brand-soft px-4 py-3 text-[13.5px] text-brand">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* List */}
      <div className="border border-line bg-canvas divide-y divide-line">
        {items.length === 0 ? (
          <div className="p-10 text-center text-[14px] text-muted">
            {loading ? 'Loading problem statements…' : 'No Phase-1 problem statements submitted yet.'}
          </div>
        ) : (
          items.map((item) => {
            const id = item._id || item.registrationId;
            const expanded = expandedId === id;
            const busy = busyId === item._id;
            const draft = item._id ? drafts[item._id] : null;

            return (
              <div key={id} className="p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold text-brand">
                        {item.registrationId}
                      </span>
                      <span className="rounded border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-muted">
                        {item.campus}
                      </span>
                      {item.category ? (
                        <span className="rounded border border-line bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink">
                          {item.category}
                        </span>
                      ) : null}
                      <span className="rounded border border-brand/30 bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                        {item.reviewStatus}
                      </span>
                      {item.score !== null && item.score !== undefined && (
                        <span className="rounded border border-line bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink tabular-nums">
                          Score: {item.score}/100
                        </span>
                      )}
                    </div>
                    <h3 className="text-[17px] font-semibold text-ink">{item.problemTitle}</h3>
                    <p className="text-[13px] text-muted">
                      Team <strong className="text-ink">{item.teamName}</strong> · Lead:{' '}
                      {item.leaderName} ({item.leaderEmail}) · {item.sdgTheme}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : id)}
                      className="inline-flex items-center gap-1 rounded-md border border-brand/30 bg-brand-soft px-3.5 py-1.5 text-[12.5px] font-medium text-brand hover:bg-brand hover:text-white transition-colors"
                    >
                      {expanded ? 'Hide details' : 'Review answers'}
                      {expanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDelete(item)}
                      className="inline-flex items-center justify-center rounded-md border border-line bg-canvas p-1.5 text-muted hover:text-brand hover:border-brand/40 disabled:opacity-60"
                      title="Delete submission"
                      aria-label={`Delete submission for ${item.teamName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="mt-4 space-y-4">
                    {/* Problem Definition */}
                    <div className="rounded-md border border-line bg-surface p-4 space-y-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
                        Section A · Problem Definition
                      </p>
                      {[
                        ['01. What is the exact problem?', item.exactProblem],
                        ['02. Who are facing it?', item.whoAreFacing],
                        ['03. Why is it important to solve?', item.whyImportant],
                        [
                          `04. Have you / relatives faced this problem? (${item.personalExperienceChoice})`,
                          item.personalExperience,
                        ],
                        ['05. What motivated you to choose this problem?', item.motivation],
                        ['06. Current solutions', item.currentSolutions],
                        ['07. Drawbacks in current solutions', item.drawbacks || '—'],
                      ].map(([q, ans]) => (
                        <div key={q} className="border-t border-line pt-2.5 first:border-t-0 first:pt-0">
                          <p className="text-[12px] font-semibold text-ink">{q}</p>
                          <p className="mt-0.5 whitespace-pre-wrap text-[13px] leading-[1.55] text-muted">
                            {ans}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Checklist */}
                    <div className="rounded-md border border-line bg-surface p-4 space-y-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand">
                        Section B · Validation Checklist
                      </p>
                      {CHECKLIST_LABELS.map((c) => {
                        const entry = item[c.key];
                        return (
                          <div
                            key={c.key}
                            className="border-t border-line pt-2.5 first:border-t-0 first:pt-0"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[12px] font-semibold text-ink">{c.label}</span>
                              <span className="rounded border border-brand/30 bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                                {entry?.answer || '—'}
                              </span>
                            </div>
                            <p className="mt-0.5 whitespace-pre-wrap text-[13px] leading-[1.55] text-muted">
                              {entry?.explanation || '—'}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Evaluation form */}
                    {draft && item._id && (
                      <div className="rounded-md border border-brand/25 bg-canvas p-4 space-y-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
                          Organizer Evaluation
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-3">
                            <label className="block text-[11.5px] font-medium text-muted mb-1">
                              Review status
                            </label>
                            <select
                              value={draft.reviewStatus}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [item._id!]: { ...draft, reviewStatus: e.target.value },
                                }))
                              }
                              className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
                            >
                              {REVIEW_STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11.5px] font-medium text-muted mb-1">
                              Score (0–100)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={draft.score}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [item._id!]: { ...draft, score: e.target.value },
                                }))
                              }
                              placeholder="e.g. 85"
                              className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
                            />
                          </div>
                          <div className="sm:col-span-5">
                            <label className="block text-[11.5px] font-medium text-muted mb-1">
                              Reviewer notes (internal)
                            </label>
                            <input
                              type="text"
                              value={draft.reviewerNotes}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [item._id!]: { ...draft, reviewerNotes: e.target.value },
                                }))
                              }
                              placeholder="Notes for judging panel"
                              className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
                            />
                          </div>
                          <div className="sm:col-span-2 flex items-end">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleSaveReview(item)}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-brand px-4 py-2 text-[13px] font-medium text-white hover:bg-brand-hover disabled:opacity-60"
                            >
                              {busy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Save className="h-3.5 w-3.5" />
                              )}
                              Save
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-muted">
                          Submitted{' '}
                          {new Date(item.submittedAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          · Revision {item.revisionCount || 1}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
