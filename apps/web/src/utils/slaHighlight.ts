import type { Request } from '../types';

export interface SlaHighlight {
  label: string;
  rowClass: string;
  badgeClass: string;
}

export function getSlaHighlight(request: Request): SlaHighlight | null {
  const now = Date.now();
  const createdAt = new Date(request.createdAt).getTime();
  const updatedAt = new Date(request.updatedAt).getTime();

  // Urgent + not Done + createdAt older than 24h ⇒ Overdue
  if (
    request.priority === 'Urgent' &&
    request.status !== 'Done' &&
    now - createdAt > 24 * 60 * 60 * 1000
  ) {
    return {
      label: 'Overdue',
      rowClass: 'bg-red-50',
      badgeClass: 'bg-red-100 text-red-800',
    };
  }

  // High + Blocked + updatedAt older than 48h ⇒ Stale Blocked
  if (
    request.priority === 'High' &&
    request.status === 'Blocked' &&
    now - updatedAt > 48 * 60 * 60 * 1000
  ) {
    return {
      label: 'Stale Blocked',
      rowClass: 'bg-yellow-50',
      badgeClass: 'bg-yellow-100 text-yellow-800',
    };
  }

  return null;
}
