import { z } from 'zod';

// Client-side validation schema matching backend
export const RequestFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(120, 'Title must be at most 120 characters'),
  type: z.enum(['Bug', 'Ops', 'Engineering', 'Access', 'Other'], {
    errorMap: () => ({ message: 'Please select a valid type' })
  }),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent'], {
    errorMap: () => ({ message: 'Please select a valid priority' })
  }),
  requestedBy: z.string().min(2, 'Requested By must be at least 2 characters').max(60, 'Requested By must be at most 60 characters'),
  description: z.string().max(2000, 'Description must be at most 2000 characters').optional().or(z.literal('')),
});

export type RequestFormData = z.infer<typeof RequestFormSchema>;

// Extended schema for editing (includes status)
export const RequestEditSchema = RequestFormSchema.extend({
  status: z.enum(['Open', 'In Progress', 'Blocked', 'Done']),
});

export type RequestEditData = z.infer<typeof RequestEditSchema>;
