import { useState, useEffect } from 'react';
import { fetchRequests } from '../api';
import type { Request } from '../types';

export function useRequests(refreshTrigger?: number) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchRequests();
      setRequests(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load requests';
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        setError('Cannot connect to API server. Make sure the API is running on port 8000.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [refreshTrigger]);

  return { requests, loading, error, loadRequests, setRequests };
}
