export interface AuthorizedUser {
  id: string;
  username: string;
  password: string;
  label: 'User 1' | 'User 2' | 'User 3';
}

export const AUTHORIZED_USERS: AuthorizedUser[] = [
  { id: 'user_1', username: '1', password: '0', label: 'User 1' },
  { id: 'user_2', username: '2', password: '1', label: 'User 2' },
  { id: 'user_3', username: '3', password: '2', label: 'User 3' },
];

export const SESSION_UNLOCK_KEY = 'g4_amx_session_unlocked';
export const SESSION_USER_KEY = 'g4_amx_session_user';
export const AUDIT_STORAGE_KEY = 'g4_amx_audit_journal_v1';
export const AUDIT_UPDATED_EVENT = 'g4:audit-updated';

export type AuditSeverityLevel = 'Info' | 'Validare' | 'Atenție' | 'Critic';

export interface GlobalAuditEntry {
  id: string;
  timestamp: string;
  actiune: string;
  severitate: AuditSeverityLevel;
  stageId: number | null;
  autor: string;
  detalii: string;
}

export function authenticateUser(username: string, password: string): AuthorizedUser | null {
  const normalized = username.trim();
  return (
    AUTHORIZED_USERS.find(
      (user) => user.username === normalized && user.password === password
    ) ?? null
  );
}

export function readSessionUser(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = sessionStorage.getItem(SESSION_USER_KEY);
    if (saved && AUTHORIZED_USERS.some((u) => u.label === saved)) {
      return saved;
    }
    if (sessionStorage.getItem(SESSION_UNLOCK_KEY) === 'true') {
      return 'User 1';
    }
    return null;
  } catch {
    return null;
  }
}

export function recordGlobalAuditAction(
  actiune: string,
  stageId: number | null,
  userLabel: string,
  detalii: string,
  severitate: AuditSeverityLevel = 'Info'
): GlobalAuditEntry {
  const entry: GlobalAuditEntry = {
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    actiune,
    severitate,
    stageId,
    autor: userLabel || 'User 1',
    detalii,
  };

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const current = Array.isArray(parsed) ? parsed : [];
      const updated = [entry, ...current];
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(AUDIT_UPDATED_EVENT, { detail: updated }));
    } catch {
      // Ignore storage quota/availability errors
    }
  }

  return entry;
}
