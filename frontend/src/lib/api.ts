const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api').replace(/\/+$/, '');

export interface MemberPayload {
  fullName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other' | '';
  rollNumber?: string;
  campus?: string;
  yearOfStudy?: string;
  branch?: string;
  role?: string;
}

export interface RegistrationPayload {
  teamName: string;
  teamSize: number;
  campus: string;
  institutionName?: string;
  ideaDomain?: string;
  projectTitle?: string;
  projectPitch?: string;
  leader: MemberPayload;
  members: MemberPayload[];
  agreedToRules: boolean;
}

export interface RegistrationRecord {
  _id?: string;
  registrationId: string;
  teamName: string;
  teamSize: number;
  campus: string;
  institutionName: string;
  ideaDomain: string;
  projectTitle: string;
  projectPitch?: string;
  status: string;
  currentPhase: number;
  notes?: string;
  leader: MemberPayload;
  members: MemberPayload[];
  createdAt: string;
  updatedAt?: string;
}

export interface PublicStats {
  totalTeams: number;
  totalBuilders: number;
  campusBreakdown: { campus: string; teams: number; builders: number }[];
  sizeBreakdown: { teamSize: number; count: number }[];
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`, { cache: 'no-store' });
  return parseJson<{ success: boolean; database: string }>(res);
}

export async function fetchPublicStats() {
  const res = await fetch(`${API_BASE}/registrations/stats`, { cache: 'no-store' });
  return parseJson<{ success: boolean; data: PublicStats }>(res);
}

export async function checkTeamName(name: string) {
  const res = await fetch(
    `${API_BASE}/registrations/check-team?name=${encodeURIComponent(name)}`,
    { cache: 'no-store' }
  );
  return parseJson<{ success: boolean; available: boolean }>(res);
}

export async function submitRegistration(payload: RegistrationPayload) {
  const res = await fetch(`${API_BASE}/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ success: boolean; message: string; data: RegistrationRecord }>(res);
}

export async function lookupRegistration(query: string) {
  const res = await fetch(
    `${API_BASE}/registrations/lookup?query=${encodeURIComponent(query)}`,
    { cache: 'no-store' }
  );
  return parseJson<{ success: boolean; data: RegistrationRecord }>(res);
}

export async function fetchAdminRegistrations(
  adminKey: string,
  params: { campus?: string; status?: string; teamSize?: string; search?: string; limit?: number } = {}
) {
  const sp = new URLSearchParams();
  if (params.campus) sp.set('campus', params.campus);
  if (params.status) sp.set('status', params.status);
  if (params.teamSize) sp.set('teamSize', params.teamSize);
  if (params.search) sp.set('search', params.search);
  sp.set('limit', String(params.limit ?? 200));

  const res = await fetch(`${API_BASE}/admin/registrations?${sp.toString()}`, {
    headers: { 'x-admin-key': adminKey },
    cache: 'no-store',
  });
  return parseJson<{
    success: boolean;
    data: {
      items: RegistrationRecord[];
      analytics: {
        totalTeams: number;
        totalBuilders: number;
        byCampus: { campus: string; teams: number; builders: number }[];
        byStatus: { status: string; count: number }[];
        bySize: { teamSize: number; count: number }[];
      };
    };
  }>(res);
}

export async function updateAdminRegistration(
  adminKey: string,
  id: string,
  patch: {
    status?: string;
    currentPhase?: number;
    notes?: string;
    teamName?: string;
    teamSize?: number;
    campus?: string;
    leader?: MemberPayload;
    members?: MemberPayload[];
  }
) {
  const res = await fetch(`${API_BASE}/admin/registrations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
    body: JSON.stringify(patch),
  });
  return parseJson<{ success: boolean; data: RegistrationRecord }>(res);
}

export async function deleteAdminRegistration(adminKey: string, id: string) {
  const res = await fetch(`${API_BASE}/admin/registrations/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-key': adminKey },
  });
  return parseJson<{ success: boolean; message: string }>(res);
}

export function getAdminExportUrl(adminKey: string) {
  return `${API_BASE}/admin/export?adminKey=${encodeURIComponent(adminKey)}`;
}

// ==================== PHASE-1 PROBLEM STATEMENTS ====================

export interface ChecklistAnswer {
  answer: 'Yes' | 'No' | '';
  explanation: string;
}

export interface Phase1Payload {
  registrationId: string;
  leaderEmail: string;
  problemTitle: string;
  category: 'Software' | 'Hardware' | 'Hardware & Software' | '';
  sdgTheme: string;
  exactProblem: string;
  whoAreFacing: string;
  whyImportant: string;
  personalExperienceChoice: 'Yes' | 'No' | '';
  personalExperience: string;
  motivation: string;
  currentSolutions: string;
  drawbacks: string;
  isRelevant: ChecklistAnswer;
  isTeamPassionate: ChecklistAnswer;
  isPainfulOrDesirable: ChecklistAnswer;
  mattersToMany: ChecklistAnswer;
  notAlreadySolved: ChecklistAnswer;
  originalityConfirmed: boolean;
}

export interface ProblemStatementRecord extends Phase1Payload {
  _id?: string;
  teamName: string;
  campus: string;
  teamSize: number;
  leaderName: string;
  wordCounts?: Record<string, number>;
  reviewStatus: 'Submitted' | 'Under Review' | 'Shortlisted' | 'Not Shortlisted';
  score?: number | null;
  reviewerNotes?: string;
  submittedAt: string;
  updatedAt?: string;
  revisionCount?: number;
}

export interface Phase1VerifyResponse {
  team: {
    registrationId: string;
    teamName: string;
    campus: string;
    teamSize: number;
    status: string;
    leader: { fullName: string; email: string; campus: string };
    members: { fullName: string; campus: string }[];
  };
  submission: ProblemStatementRecord | null;
}

export async function fetchPhase1Status(registrationId: string) {
  const res = await fetch(
    `${API_BASE}/phase1/status?registrationId=${encodeURIComponent(registrationId)}`,
    { cache: 'no-store' }
  );
  return parseJson<{
    success: boolean;
    data: {
      submitted: boolean;
      problemTitle?: string;
      sdgTheme?: string;
      reviewStatus?: string;
      submittedAt?: string;
      updatedAt?: string;
      revisionCount?: number;
    };
  }>(res);
}

export async function verifyPhase1Team(registrationId: string, leaderEmail: string) {
  const res = await fetch(`${API_BASE}/phase1/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ registrationId, leaderEmail }),
  });
  return parseJson<{ success: boolean; data: Phase1VerifyResponse }>(res);
}

export async function submitPhase1Statement(payload: Phase1Payload) {
  const res = await fetch(`${API_BASE}/phase1/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ success: boolean; message: string; data: ProblemStatementRecord }>(res);
}

export async function fetchAdminProblemStatements(
  adminKey: string,
  params: { campus?: string; reviewStatus?: string; sdg?: string; category?: string; search?: string } = {}
) {
  const sp = new URLSearchParams();
  if (params.campus) sp.set('campus', params.campus);
  if (params.reviewStatus) sp.set('reviewStatus', params.reviewStatus);
  if (params.sdg) sp.set('sdg', params.sdg);
  if (params.category) sp.set('category', params.category);
  if (params.search) sp.set('search', params.search);
  const res = await fetch(`${API_BASE}/admin/problem-statements?${sp.toString()}`, {
    headers: { 'x-admin-key': adminKey },
    cache: 'no-store',
  });
  return parseJson<{
    success: boolean;
    data: {
      items: ProblemStatementRecord[];
      analytics: {
        totalRegistered: number;
        totalSubmitted: number;
        pendingCount: number;
        byCampus: { campus: string; count: number }[];
        byReviewStatus: { status: string; count: number }[];
        byCategory?: { category: string; count: number }[];
      };
    };
  }>(res);
}

export async function updateAdminProblemStatement(
  adminKey: string,
  id: string,
  patch: { reviewStatus?: string; score?: number | null; reviewerNotes?: string }
) {
  const res = await fetch(`${API_BASE}/admin/problem-statements/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
    body: JSON.stringify(patch),
  });
  return parseJson<{ success: boolean; data: ProblemStatementRecord }>(res);
}

export async function deleteAdminProblemStatement(adminKey: string, id: string) {
  const res = await fetch(`${API_BASE}/admin/problem-statements/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-key': adminKey },
  });
  return parseJson<{ success: boolean; message: string }>(res);
}

export function getAdminProblemStatementsExportUrl(adminKey: string) {
  return `${API_BASE}/admin/problem-statements/export?adminKey=${encodeURIComponent(adminKey)}`;
}

// ==================== ADMIN EMAIL BROADCAST ====================

export interface EmailStatusData {
  smtpConfigured: boolean;
  provider?: 'brevo' | 'resend' | 'smtp' | 'none';
  providerLabel?: string;
  smtpHost: string | null;
  smtpPort: number | null;
  smtpFrom: string | null;
  frontendUrl: string;
  totalActiveTeams: number;
  totalSubmitted: number;
  pendingSubmission: number;
}

export async function fetchAdminEmailStatus(adminKey: string) {
  const res = await fetch(`${API_BASE}/admin/email/status`, {
    headers: { 'x-admin-key': adminKey },
    cache: 'no-store',
  });
  return parseJson<{ success: boolean; data: EmailStatusData }>(res);
}

export async function sendAdminEmails(
  adminKey: string,
  payload: {
    mode: 'test' | 'bulk';
    testEmail?: string;
    campus?: string;
    filter?: 'all' | 'not_submitted' | 'submitted';
    subject: string;
    bodyTemplate: string;
  }
) {
  const res = await fetch(`${API_BASE}/admin/email/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
    body: JSON.stringify(payload),
  });
  return parseJson<{
    success: boolean;
    message: string;
    data: {
      totalTargets?: number;
      sent: number;
      failed: number;
      failures: { registrationId: string; teamName: string; email: string; error: string }[];
    };
  }>(res);
}

export function getAdminLeadersCsvUrl(adminKey: string) {
  return `${API_BASE}/admin/email/leaders-csv?adminKey=${encodeURIComponent(adminKey)}`;
}
