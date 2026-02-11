import { useState } from 'react';
import type { FormEvent } from "react";
import { RequestFormSchema, type RequestFormData } from '../validation';
import { createRequest, ValidationError } from '../api';
import type { RequestType, Priority } from '../types';
import Toast, { type ToastType } from './Toast';

interface IntakeFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function IntakeForm({ onSuccess, onCancel }: IntakeFormProps) {
  const [formData, setFormData] = useState<RequestFormData>({
    title: '',
    type: 'Bug',
    priority: 'Medium',
    requestedBy: '',
    description: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof RequestFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof RequestFormData, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const validateField = (field: keyof RequestFormData, value: any) => {
    try {
      const fieldSchema = RequestFormSchema.shape[field];
      if (fieldSchema) {
        fieldSchema.parse(value);
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
    } catch (error: any) {
      if (error.errors && error.errors[0]) {
        setErrors(prev => ({
          ...prev,
          [field]: error.errors[0].message,
        }));
      }
    }
  };

  const handleBlur = (field: keyof RequestFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const handleChange = (field: keyof RequestFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field, value);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    const allFields: (keyof RequestFormData)[] = ['title', 'type', 'priority', 'requestedBy', 'description'];
    allFields.forEach(field => setTouched(prev => ({ ...prev, [field]: true })));

    // Validate entire form
    const result = RequestFormSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof RequestFormData, string>> = {};
      result.error.errors.forEach((error) => {
        const field = error.path[0] as keyof RequestFormData;
        fieldErrors[field] = error.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await createRequest(result.data);
      setToast({ message: 'Request created', type: 'success' });
      // Clear form
      setFormData({
        title: '',
        type: 'Bug',
        priority: 'Medium',
        requestedBy: '',
        description: '',
      });
      setErrors({});
      setTouched({});
      
      // Call success callback (e.g., navigate to dashboard)
      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
        }, 1000);
      }
    } catch (error) {
      let errorMessage = 'Create failed';
      let serverErrors: Partial<Record<keyof RequestFormData, string>> = {};
      
      if (error instanceof ValidationError) {
        errorMessage = error.message;
        // Parse server validation errors and display them inline
        if (error.details) {
          error.details.forEach((detail) => {
            const field = detail.path?.[0] as keyof RequestFormData;
            if (field) {
              serverErrors[field] = detail.message || 'Invalid value';
            }
          });
          if (Object.keys(serverErrors).length > 0) {
            setErrors(prev => ({ ...prev, ...serverErrors }));
            // Mark fields as touched so errors show
            Object.keys(serverErrors).forEach(field => {
              setTouched(prev => ({ ...prev, [field as keyof RequestFormData]: true }));
            });
          }
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      setToast({ message: errorMessage, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    setFormData({
      title: '',
      type: 'Bug',
      priority: 'Medium',
      requestedBy: '',
      description: '',
    });
    setErrors({});
    setTouched({});
  };

  const isFormValid = Object.keys(errors).length === 0 && 
    formData.title.length >= 3 && 
    formData.requestedBy.length >= 2;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Create New Request</h1>
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              ← Back to Dashboard
            </button>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              onBlur={() => handleBlur('title')}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.title && touched.title
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="Enter request title (3-120 characters)"
            />
            {errors.title && touched.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title}</p>
            )}
          </div>

          {/* Type */}
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
              Type <span className="text-red-500">*</span>
            </label>
            <select
              id="type"
              value={formData.type}
              onChange={(e) => handleChange('type', e.target.value as RequestType)}
              onBlur={() => handleBlur('type')}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.type && touched.type
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
            >
              <option value="Bug">Bug</option>
              <option value="Ops">Ops</option>
              <option value="Engineering">Engineering</option>
              <option value="Access">Access</option>
              <option value="Other">Other</option>
            </select>
            {errors.type && touched.type && (
              <p className="mt-1 text-sm text-red-600">{errors.type}</p>
            )}
          </div>

          {/* Priority */}
          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
              Priority <span className="text-red-500">*</span>
            </label>
            <select
              id="priority"
              value={formData.priority}
              onChange={(e) => handleChange('priority', e.target.value as Priority)}
              onBlur={() => handleBlur('priority')}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.priority && touched.priority
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
            {errors.priority && touched.priority && (
              <p className="mt-1 text-sm text-red-600">{errors.priority}</p>
            )}
          </div>

          {/* Requested By */}
          <div>
            <label htmlFor="requestedBy" className="block text-sm font-medium text-gray-700 mb-1">
              Requested By <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="requestedBy"
              value={formData.requestedBy}
              onChange={(e) => handleChange('requestedBy', e.target.value)}
              onBlur={() => handleBlur('requestedBy')}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.requestedBy && touched.requestedBy
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="Enter your name (2-60 characters)"
            />
            {errors.requestedBy && touched.requestedBy && (
              <p className="mt-1 text-sm text-red-600">{errors.requestedBy}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-gray-500 text-xs">(optional)</span>
            </label>
            <textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              onBlur={() => handleBlur('description')}
              rows={6}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.description && touched.description
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="Enter request description (max 2000 characters)"
            />
            <div className="mt-1 flex justify-between">
              {errors.description && touched.description && (
                <p className="text-sm text-red-600">{errors.description}</p>
              )}
              <p className={`text-xs ml-auto ${(formData.description?.length || 0) > 2000 ? 'text-red-600' : 'text-gray-500'}`}>
                {(formData.description?.length || 0)} / 2000
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className={`flex-1 px-6 py-3 rounded-lg font-medium transition-colors ${
                isFormValid && !isSubmitting
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
