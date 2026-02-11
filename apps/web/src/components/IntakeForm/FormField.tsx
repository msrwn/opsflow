import type { RequestFormData } from '../../validation';

interface FormFieldProps {
  label: string;
  name: keyof RequestFormData;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  required?: boolean;
  type?: 'text' | 'textarea';
  placeholder?: string;
  maxLength?: number;
  rows?: number;
}

export default function FormField({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  required,
  type = 'text',
  placeholder,
  maxLength,
  rows = 6,
}: FormFieldProps) {
  const hasError = error && touched;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
        {!required && <span className="text-gray-500 text-xs">(optional)</span>}
      </label>
      {type === 'textarea' ? (
        <>
          <textarea
            id={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            rows={rows}
            maxLength={maxLength}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              hasError
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder={placeholder}
          />
          <div className="mt-1 flex justify-between">
            {hasError && <p className="text-sm text-red-600">{error}</p>}
            {maxLength && (
              <p className={`text-xs ml-auto ${(value?.length || 0) > maxLength ? 'text-red-600' : 'text-gray-500'}`}>
                {(value?.length || 0)} / {maxLength}
              </p>
            )}
          </div>
        </>
      ) : (
        <>
          <input
            type={type}
            id={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              hasError
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder={placeholder}
          />
          {hasError && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}
