export type RequestType = 'Bug' | 'Ops' | 'Engineering' | 'Access' | 'Other';
export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type Status = 'Open' | 'In Progress' | 'Blocked' | 'Done';

export interface Request {
  id: number;
  title: string;
  type: RequestType;
  priority: Priority;
  status: Status;
  requestedBy: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}
