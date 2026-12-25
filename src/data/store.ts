import {AppState} from '../types';
import {initialSeedState} from './seedData';

const STORAGE_KEY = 'skillswap_campus_state_v1';

export const POINTS_FOR_SESSION_COMPLETE = 50;
export const POINTS_FOR_REVIEW = 10;

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialSeedState;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.skills)) {
      return initialSeedState;
    }
    return {
      currentUserId: parsed.currentUserId ?? null,
      users: parsed.users,
      skills: parsed.skills,
      requests: Array.isArray(parsed.requests) ? parsed.requests : initialSeedState.requests,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : initialSeedState.sessions,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : initialSeedState.reviews,
      activities: Array.isArray(parsed.activities) ? parsed.activities : initialSeedState.activities,
      reports: Array.isArray(parsed.reports) ? parsed.reports : initialSeedState.reports,
    };
  } catch {
    return initialSeedState;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetAppState(): AppState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return initialSeedState;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function formatShortDate(dateStr: string): string {
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime12h(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatRelativeTime(isoStr: string): string {
  const ts = new Date(isoStr).getTime();
  if (Number.isNaN(ts)) return isoStr;
  const diffMs = Date.now() - ts;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatShortDate(isoStr);
}

export function getInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.\s*/i, '').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
