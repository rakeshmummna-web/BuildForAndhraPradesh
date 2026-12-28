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
