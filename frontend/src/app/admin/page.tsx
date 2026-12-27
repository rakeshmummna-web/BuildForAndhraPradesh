'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CAMPUS_SELECT_OPTIONS } from '@/data/eventData';
import {
  deleteAdminRegistration,
  fetchAdminRegistrations,
  getAdminExportUrl,
  MemberPayload,
  RegistrationRecord,
  updateAdminRegistration,
} from '@/lib/api';

const SESSION_KEY = 'tic_admin_key';

const STATUS_OPTIONS = [
  'Registered',
  'Verified',
  'Phase 1',
  'Phase 2',
  'Phase 3',
  'Finalist',
  'Withdrawn',
] as const;

const PHASE_OPTIONS = [1, 2, 3, 4] as const;

interface Analytics {
  totalTeams: number;
  totalBuilders: number;
  byCampus: { campus: string; teams: number; builders: number }[];
  byStatus: { status: string; count: number }[];
  bySize: { teamSize: number; count: number }[];
}

function isInterCampusTeam(team: RegistrationRecord): boolean {
  const campuses = new Set<string>();
  if (team.leader?.campus) campuses.add(team.leader.campus);
  else if (team.campus) campuses.add(team.campus);
  for (const m of team.members || []) {
    if (m.campus) campuses.add(m.campus);
  }
  return campuses.size > 1;
}

function MemberRow({ label, member, fallbackCampus }: { label: string; member: MemberPayload; fallbackCampus: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 py-2.5 text-[13px] border-t border-line first:border-t-0">
      <div className="md:col-span-3">
        <span className="font-semibold text-ink">{member.fullName}</span>
        <span className="block text-[11px] font-medium text-brand">{label}</span>
      </div>
      <div className="md:col-span-2 text-muted">
        <span className="text-ink">{member.campus || fallbackCampus}</span>
        {member.rollNumber ? <span className="block text-[12px]">{member.rollNumber}</span> : null}
      </div>
      <div className="md:col-span-3 text-muted break-all">
        <span className="text-ink">{member.email}</span>
        <span className="block text-[12px]">{member.phone}</span>
      </div>
      <div className="md:col-span-2 text-muted">
        {member.gender || '—'}
      </div>
      <div className="md:col-span-2 text-muted">
        {[member.yearOfStudy, member.branch].filter(Boolean).join(' · ') || '—'}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [authed, setAuthed] = useState(false);

  const [items, setItems] = useState<RegistrationRecord[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [campusFilter, setCampusFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sizeFilter, setSizeFilter] = useState('ALL');

  const loadData = useCallback(
    async (
      key: string,
      filters?: { campus?: string; status?: string; teamSize?: string; search?: string }
    ) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchAdminRegistrations(key, {
          campus: filters?.campus ?? campusFilter,
          status: filters?.status ?? statusFilter,
          teamSize: filters?.teamSize ?? sizeFilter,
          search: filters?.search ?? search,
          limit: 200,
        });
        setItems(res.data.items);
        setAnalytics(res.data.analytics);
        setAuthed(true);
        setAdminKey(key);
        sessionStorage.setItem(SESSION_KEY, key);
      } catch (err) {
        const status = (err as Error & { status?: number })?.status;
        if (status === 401) {
          setAuthed(false);
          setAdminKey('');
          sessionStorage.removeItem(SESSION_KEY);
          setError('Invalid admin access key.');
        } else {
          setError(err instanceof Error ? err.message : 'Failed to load registrations.');
        }
      } finally {
        setLoading(false);
      }
    },
    [campusFilter, statusFilter, sizeFilter, search]
  );

  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) {
      setKeyInput(saved);
      void loadData(saved, { campus: 'ALL', status: 'ALL', teamSize: 'ALL', search: '' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setError('Enter the admin access key.');
      return;
    }
    await loadData(trimmed, { campus: 'ALL', status: 'ALL', teamSize: 'ALL', search: '' });
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setAdminKey('');
    setKeyInput('');
    setAuthed(false);
    setItems([]);
    setAnalytics(null);
    setError(null);
  };

  const handleApplyFilters = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!adminKey) return;
    void loadData(adminKey);
  };

  const handleUpdate = async (
    record: RegistrationRecord,
    patch: { status?: string; currentPhase?: number }
  ) => {
    if (!record._id || !adminKey) return;
    setBusyId(record._id);
    setError(null);
    try {
      const res = await updateAdminRegistration(adminKey, record._id, patch);
      setItems((prev) => prev.map((it) => (it._id === record._id ? res.data : it)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record: RegistrationRecord) => {
    if (!record._id || !adminKey) return;
    const ok = window.confirm(
      `Delete registration "${record.teamName}" (${record.registrationId})? This cannot be undone.`
    );
    if (!ok) return;
    setBusyId(record._id);
    setError(null);
    try {
      await deleteAdminRegistration(adminKey, record._id);
      await loadData(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar />
      <main className="flex-1 bg-surface py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {!authed ? (
            <div className="mx-auto max-w-md border border-line bg-canvas p-6 sm:p-8">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand text-white mb-4">
                <Lock className="h-5 w-5" />
              </div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
                Organizer Console
              </p>
              <h1 className="mt-1.5 text-[26px] font-bold tracking-tight text-ink">
                Admin access
              </h1>
              <p className="mt-1.5 text-[14px] text-muted">
                Enter your organizer access key to view registrations, manage phases, and export CSV.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="adminKey" className="block text-[13px] font-medium text-ink mb-1.5">
                    Access key
                  </label>
                  <input
                    id="adminKey"
                    type="password"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="Enter ADMIN_ACCESS_KEY"
                    className="w-full rounded-md border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted/70 outline-none focus:border-brand"
                    autoComplete="current-password"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 border border-brand/40 bg-brand-soft px-3.5 py-2.5 text-[13px] text-brand">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying…
                    </>
                  ) : (
                    'Open admin panel'
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
                    Organizer Console
                  </p>
                  <h1 className="mt-1 text-[28px] sm:text-[34px] font-bold tracking-[-0.03em] text-ink">
                    Registrations
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void loadData(adminKey)}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-md border border-line bg-canvas px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-subtle disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <a
                    href={getAdminExportUrl(adminKey)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-brand-hover"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </a>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 rounded-md border border-line bg-canvas px-4 py-2 text-[13px] font-medium text-muted transition-colors hover:text-ink hover:bg-subtle"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>

              {/* Analytics strip */}
              {analytics && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line bg-canvas divide-y sm:divide-y-0 sm:divide-x divide-line">
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                      Total Teams
                    </p>
                    <p className="mt-1 text-[28px] font-bold text-ink tabular-nums">
                      {analytics.totalTeams}
                    </p>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                      Total Students
                    </p>
                    <p className="mt-1 text-[28px] font-bold text-ink tabular-nums">
                      {analytics.totalBuilders}
                    </p>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                      By Campus
                    </p>
                    <div className="mt-1.5 space-y-1 text-[13px]">
                      {analytics.byCampus.length === 0 ? (
                        <span className="text-muted">No registrations yet</span>
                      ) : (
                        analytics.byCampus.map((c) => (
                          <div key={c.campus} className="flex justify-between gap-2">
                            <span className="text-muted truncate">{c.campus}</span>
                            <span className="font-semibold text-ink tabular-nums">{c.teams}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                      By Team Size
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2 text-[13px]">
                      {analytics.bySize.length === 0 ? (
                        <span className="text-muted">No data</span>
                      ) : (
                        analytics.bySize.map((s) => (
                          <span
                            key={s.teamSize}
                            className="rounded border border-line bg-surface px-2.5 py-1 text-ink tabular-nums"
                          >
                            {s.teamSize} members: <strong>{s.count}</strong>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Filters */}
              <form
                onSubmit={handleApplyFilters}
                className="border border-line bg-canvas p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3"
              >
                <div className="relative lg:col-span-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search ID, team, leader name or email"
                    className="w-full rounded-md border border-line bg-canvas pl-9 pr-3 py-2 text-[13px] text-ink placeholder:text-muted/70 outline-none focus:border-brand"
                  />
                </div>

                <select
                  value={campusFilter}
                  onChange={(e) => setCampusFilter(e.target.value)}
                  className="lg:col-span-3 rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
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
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={sizeFilter}
                  onChange={(e) => setSizeFilter(e.target.value)}
                  className="lg:col-span-2 rounded-md border border-line bg-canvas px-3 py-2 text-[13px] text-ink outline-none focus:border-brand"
                >
                  <option value="ALL">All sizes</option>
                  <option value="3">3 students</option>
                  <option value="4">4 students</option>
                  <option value="5">5 students</option>
                </select>

                <button
                  type="submit"
                  className="lg:col-span-1 rounded-md bg-brand px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-brand-hover"
                >
                  Filter
                </button>
              </form>

              {error && (
                <div className="flex items-start gap-2.5 border border-brand/40 bg-brand-soft px-4 py-3 text-[14px] text-brand">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Results */}
              <div className="border border-line bg-canvas divide-y divide-line">
                {items.length === 0 ? (
                  <div className="p-10 text-center text-[14px] text-muted">
                    {loading ? 'Loading registrations…' : 'No registrations found.'}
                  </div>
                ) : (
                  items.map((team) => {
                    const id = team._id || team.registrationId;
                    const expanded = expandedId === id;
                    const interCampus = isInterCampusTeam(team);
                    const busy = busyId === team._id;

                    return (
                      <div key={id} className="p-4 sm:p-5">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          {/* Team info */}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[12px] font-semibold text-brand">
                                {team.registrationId}
                              </span>
                              <span className="rounded border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-muted tabular-nums">
                                {team.teamSize} students
                              </span>
                              {interCampus && (
                                <span className="rounded border border-brand/30 bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                                  Inter-campus
                                </span>
                              )}
                            </div>
                            <h2 className="text-[17px] font-semibold text-ink truncate">
                              {team.teamName}
                            </h2>
                            <p className="text-[13px] text-muted">
                              Lead: <span className="text-ink font-medium">{team.leader.fullName}</span>{' '}
                              · {team.leader.email} · {team.leader.phone} ·{' '}
                              <span className="text-ink">{team.leader.campus || team.campus}</span>
                            </p>
                          </div>

                          {/* Controls */}
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Status for ${team.teamName}`}
                              value={team.status}
                              disabled={busy}
                              onChange={(e) => void handleUpdate(team, { status: e.target.value })}
                              className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-[12.5px] font-medium text-ink outline-none focus:border-brand disabled:opacity-60"
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>

                            <select
                              aria-label={`Phase for ${team.teamName}`}
                              value={team.currentPhase}
                              disabled={busy}
                              onChange={(e) =>
                                void handleUpdate(team, { currentPhase: Number(e.target.value) })
                              }
                              className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-[12.5px] font-medium text-ink outline-none focus:border-brand disabled:opacity-60"
                            >
                              {PHASE_OPTIONS.map((p) => (
                                <option key={p} value={p}>
                                  Phase {p}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => setExpandedId(expanded ? null : id)}
                              className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-3 py-1.5 text-[12.5px] font-medium text-ink hover:bg-subtle"
                            >
                              Roster
                              {expanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDelete(team)}
                              className="inline-flex items-center justify-center rounded-md border border-line bg-canvas p-1.5 text-muted hover:text-brand hover:border-brand/40 disabled:opacity-60"
                              title="Delete team"
                              aria-label={`Delete ${team.teamName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {expanded && (
                          <div className="mt-4 rounded-md border border-line bg-surface px-4 py-2">
                            <div className="hidden md:grid md:grid-cols-12 gap-2 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                              <div className="md:col-span-3">Name</div>
                              <div className="md:col-span-2">Campus / ID</div>
                              <div className="md:col-span-3">Contact</div>
                              <div className="md:col-span-2">Gender</div>
                              <div className="md:col-span-2">Year / Branch</div>
                            </div>
                            <MemberRow
                              label="Team Lead"
                              member={team.leader}
                              fallbackCampus={team.campus}
                            />
                            {(team.members || []).map((m, idx) => (
                              <MemberRow
                                key={`${m.email}-${idx}`}
                                label={`Member ${idx + 2}`}
                                member={m}
                                fallbackCampus={team.campus}
                              />
                            ))}
                            <div className="pt-2 mt-1 border-t border-line text-[11px] text-muted">
                              Registered{' '}
                              {new Date(team.createdAt).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
