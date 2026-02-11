
import { z } from 'zod';

export const RequestSchema = z.object({
  title: z.string().min(3).max(120),
  type: z.enum(['Bug', 'Ops', 'Engineering', 'Access', 'Other']),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  status: z.enum(['Open', 'In Progress', 'Blocked', 'Done']).default('Open'),
  requestedBy: z.string().min(2).max(60),
  description: z.string().max(2000).optional(),
});

export const RequestUpdateSchema = RequestSchema.partial();
