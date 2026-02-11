import { useState } from 'react';
import { updateRequest } from '../api';
import type { Request, Status, Priority } from '../types';

export function useInlineUpdate(
  requests: Request[],
  setRequests: React.Dispatch<React.SetStateAction<Request[]>>,
  onError: (message: string) => void,
  onSuccess?: () => void
) {
  const [savingRows, setSavingRows] = useState<Set<number>>(new Set());

  const updateStatus = async (requestId: number, newStatus: Status) => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return;

    const originalStatus = request.status;
    setRequests(prev => prev.map(r => 
      r.id === requestId ? { ...r, status: newStatus } : r
    ));
    setSavingRows(prev => new Set(prev).add(requestId));

    try {
      await updateRequest(requestId, { status: newStatus });
      onSuccess?.();
    } catch (error) {
      setRequests(prev => prev.map(r => 
        r.id === requestId ? { ...r, status: originalStatus } : r
      ));
      const errorMessage = error instanceof Error ? error.message : 'Failed to update status';
      onError(errorMessage);
    } finally {
      setSavingRows(prev => {
        const newSet = new Set(prev);
        newSet.delete(requestId);
        return newSet;
      });
    }
  };

  const updatePriority = async (requestId: number, newPriority: Priority) => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return;

    const originalPriority = request.priority;
    setRequests(prev => prev.map(r => 
      r.id === requestId ? { ...r, priority: newPriority } : r
    ));
    setSavingRows(prev => new Set(prev).add(requestId));

    try {
      await updateRequest(requestId, { priority: newPriority });
      onSuccess?.();
    } catch (error) {
      setRequests(prev => prev.map(r => 
        r.id === requestId ? { ...r, priority: originalPriority } : r
      ));
      const errorMessage = error instanceof Error ? error.message : 'Failed to update priority';
      onError(errorMessage);
    } finally {
      setSavingRows(prev => {
        const newSet = new Set(prev);
        newSet.delete(requestId);
        return newSet;
      });
    }
  };

  return { savingRows, updateStatus, updatePriority };
}
