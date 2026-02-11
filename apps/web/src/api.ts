import type { Request } from './types';
import type { RequestFormData, RequestEditData } from './validation';

// Use proxy in dev, or env var in production
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export async function fetchRequests(): Promise<Request[]> {
  const url = API_BASE_URL ? `${API_BASE_URL}/api/requests` : '/api/requests';
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch requests: ${response.statusText}`);
  }
  
  return response.json();
}

export class ValidationError extends Error {
  details?: Array<{ path: string[]; message: string }>;
  
  constructor(message: string, details?: Array<{ path: string[]; message: string }>) {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}

export async function createRequest(data: RequestFormData): Promise<Request> {
  const url = API_BASE_URL ? `${API_BASE_URL}/api/requests` : '/api/requests';
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (errorData.details && Array.isArray(errorData.details)) {
      throw new ValidationError(errorData.error || 'Validation failed', errorData.details);
    }
    throw new Error(errorData.error || `Failed to create request: ${response.statusText}`);
  }
  
  return response.json();
}

export async function updateRequest(id: number, data: Partial<RequestFormData | RequestEditData>): Promise<Request> {
  const url = API_BASE_URL ? `${API_BASE_URL}/api/requests/${id}` : `/api/requests/${id}`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (errorData.details && Array.isArray(errorData.details)) {
      throw new ValidationError(errorData.error || 'Validation failed', errorData.details);
    }
    if (response.status === 404) {
      throw new Error('Request not found');
    }
    throw new Error(errorData.error || `Failed to update request: ${response.statusText}`);
  }
  
  return response.json();
}

export async function deleteRequest(id: number): Promise<void> {
  const url = API_BASE_URL ? `${API_BASE_URL}/api/requests/${id}` : `/api/requests/${id}`;
  const response = await fetch(url, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 404) {
      throw new Error('Request not found');
    }
    throw new Error(errorData.error || `Failed to delete request: ${response.statusText}`);
  }
}
