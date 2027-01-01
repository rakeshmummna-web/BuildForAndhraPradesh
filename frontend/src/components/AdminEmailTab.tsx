'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { CAMPUS_SELECT_OPTIONS } from '@/data/eventData';
import {
  EmailStatusData,
  fetchAdminEmailStatus,
  getAdminLeadersCsvUrl,
  sendAdminEmails,
} from '@/lib/api';

const DEFAULT_SUBJECT =
  'Phase-1 Problem Statement Submission – 30 days Techno-Intellect Challenge ({{teamName}})';

const DEFAULT_BODY = `Dear {{leaderName}},

Greetings from RGUKT-AP (UCIFT)!

Thank you for registering team "{{teamName}}" ({{registrationId}}) from {{campus}} for the 30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh – Edition 1.

The Phase-1 Problem Statement Submission Portal is now open! Please click the button below and verify using your Registration ID ({{registrationId}}) and this registered Team Leader email address to submit your problem statement.

Please remember:
• Keep each response concise within the indicated word limit.
• Ensure your submission is original (AI-content checks will be conducted).
• Share updates with all your team members.

Best wishes,
Organizing Team – UCIFT, RGUKT-AP`;

export function AdminEmailTab({ adminKey }: { adminKey: string }) {
  const [status, setStatus] = useState<EmailStatusData | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [bodyTemplate, setBodyTemplate] = useState(DEFAULT_BODY);
  const [campus, setCampus] = useState('ALL');
  const [filter, setFilter] = useState<'all' | 'not_submitted' | 'submitted'>('all');
  const [testEmail, setTestEmail] = useState('');

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<{
    message: string;
    sent: number;
    failed: number;
    failures: { registrationId: string; teamName: string; email: string; error: string }[];
  } | null>(null);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await fetchAdminEmailStatus(adminKey);
      setStatus(res.data);
    } catch {
      // leave null
    } finally {
      setLoadingStatus(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleSendTest = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail.trim())) {
      setError('Enter a valid test email address first.');
      return;
    }
    setSending(true);
    setError(null);
    setReport(null);
    try {
      const res = await sendAdminEmails(adminKey, {
        mode: 'test',
        testEmail: testEmail.trim(),
        subject,
        bodyTemplate,
      });
      setReport({ message: res.message, ...res.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send test email.');
    } finally {
      setSending(false);
    }
  };

  const handleSendBulk = async () => {
    const label =
      filter === 'not_submitted'
        ? 'teams that have NOT submitted Phase 1 yet'
        : filter === 'submitted'
          ? 'teams that already submitted Phase 1'
          : 'ALL registered team leaders';
    const campusLabel = campus === 'ALL' ? 'all campuses' : campus;
    const ok = window.confirm(
      `Send this email to ${label} (${campusLabel})? Make sure you sent a test email first.`
    );
    if (!ok) return;

    setSending(true);
    setError(null);
    setReport(null);
    try {
      const res = await sendAdminEmails(adminKey, {
        mode: 'bulk',
        campus,
        filter,
        subject,
        bodyTemplate,
      });
      setReport({ message: res.message, ...res.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk email send failed.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* SMTP Status Banner */}
      <div
        className={`border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          status?.smtpConfigured
            ? 'border-brand/30 bg-brand-soft'
            : 'border-line bg-canvas'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand text-white">
            <Mail className="h-4 w-4" />
          </div>
          <div>
            {loadingStatus ? (
              <p className="text-[14px] text-muted">Checking email server configuration…</p>
            ) : status?.smtpConfigured ? (
              <>
                <p className="text-[13.5px] font-semibold text-ink">
                  Email Ready · {status.providerLabel || `${status.smtpHost}:${status.smtpPort}`}
                </p>
                <p className="text-[12.5px] text-muted">
                  Sending from <strong className="text-ink">{status.smtpFrom}</strong> · Active
                  teams: <strong>{status.totalActiveTeams}</strong> · Pending Phase 1:{' '}
                  <strong>{status.pendingSubmission}</strong>
                </p>
                {status.provider === 'smtp' && (
                  <p className="mt-1 text-[11.5px] text-muted">
                    Tip: Render Free blocks SMTP ports 25/465/587. If sending times out, add{' '}
                    <code className="text-ink">BREVO_API_KEY</code> +{' '}
                    <code className="text-ink">EMAIL_FROM</code> to send over HTTPS port 443.
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-[13.5px] font-semibold text-ink">
                  Email provider not configured yet on backend
                </p>
                <p className="mt-0.5 text-[12.5px] text-muted leading-[1.5]">
                  Recommended on Render Free (port 443 HTTPS): add{' '}
                  <code className="text-ink">BREVO_API_KEY</code> and{' '}
                  <code className="text-ink">EMAIL_FROM</code> (free 300 emails/day). Or add{' '}
                  <code className="text-ink">SMTP_*</code> variables on paid hosts.
                </p>
              </>
            )}
          </div>
        </div>

        <a
          href={getAdminLeadersCsvUrl(adminKey)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-canvas px-4 py-2 text-[13px] font-medium text-ink hover:bg-subtle whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          Download Leaders CSV
        </a>
      </div>

      {/* Composer */}
      <div className="border border-line bg-canvas p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12.5px] font-medium text-ink mb-1.5">
              Recipients filter
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as 'all' | 'not_submitted' | 'submitted')}
              className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-[13.5px] text-ink outline-none focus:border-brand"
            >
              <option value="all">
                All registered team leaders ({status?.totalActiveTeams ?? '…'})
              </option>
              <option value="not_submitted">
                Pending Phase-1 submission only ({status?.pendingSubmission ?? '…'})
              </option>
              <option value="submitted">
                Already submitted Phase 1 ({status?.totalSubmitted ?? '…'})
              </option>
            </select>
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-ink mb-1.5">
              Campus filter
            </label>
            <select
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
              className="w-full rounded-md border border-line bg-canvas px-3 py-2 text-[13.5px] text-ink outline-none focus:border-brand"
            >
              <option value="ALL">All 4 RGUKT-AP campuses</option>
              {CAMPUS_SELECT_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-ink mb-1.5">
            Email Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-md border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-ink outline-none focus:border-brand"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label className="text-[12.5px] font-medium text-ink">Message body</label>
            <span className="text-[11.5px] text-muted">
              Placeholders: <code>{'{{leaderName}}'}</code>, <code>{'{{teamName}}'}</code>,{' '}
              <code>{'{{registrationId}}'}</code>, <code>{'{{campus}}'}</code>
            </span>
          </div>
          <textarea
            rows={10}
            value={bodyTemplate}
            onChange={(e) => setBodyTemplate(e.target.value)}
            className="w-full rounded-md border border-line bg-canvas px-3.5 py-2.5 text-[13.5px] leading-[1.6] text-ink outline-none focus:border-brand resize-y"
          />
          <p className="mt-1.5 text-[12px] text-muted">
            Every email automatically includes a styled button linking directly to{' '}
            <code>
              {(status?.frontendUrl || 'https://build-for-andhrapradesh.vercel.app')}/phase-1?id=&lt;RegistrationID&gt;
            </code>
            .
          </p>
        </div>

        {/* Test send row */}
        <div className="border-t border-line pt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            placeholder="Your email for a quick test send"
            className="flex-1 rounded-md border border-line bg-canvas px-3.5 py-2.5 text-[13.5px] text-ink outline-none focus:border-brand"
          />
          <button
            type="button"
            disabled={sending || !status?.smtpConfigured}
            onClick={() => void handleSendTest()}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-canvas px-5 py-2.5 text-[13.5px] font-medium text-ink hover:bg-subtle disabled:opacity-50"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Send test email
          </button>
          <button
            type="button"
            disabled={sending || !status?.smtpConfigured}
            onClick={() => void handleSendBulk()}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-brand px-6 py-2.5 text-[13.5px] font-medium text-white hover:bg-brand-hover disabled:opacity-50"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send to team leaders
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 border border-brand/40 bg-brand-soft px-4 py-3 text-[13.5px] text-brand">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {report && (
          <div className="border border-brand/30 bg-brand-soft p-4 space-y-2">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-ink">
              <CheckCircle2 className="h-4 w-4 text-brand" />
              {report.message}
            </div>
            {report.failures.length > 0 && (
              <div className="text-[12.5px] text-muted space-y-1 pt-2 border-t border-brand/20">
                <p className="font-semibold text-ink">Failed deliveries:</p>
                {report.failures.map((f) => (
                  <p key={f.registrationId}>
                    {f.registrationId} ({f.email}): {f.error}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
