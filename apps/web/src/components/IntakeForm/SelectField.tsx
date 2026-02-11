import type { RequestFormData } from '../../validation';

interface SelectFieldProps {
  label: string;
  name: keyof RequestFormData;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  required?: boolean;
  options: Array<{ value: string; label: string }>;
}

export default function SelectField({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  required,
  options,
}: SelectFieldProps) {
  const hasError = error && touched;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <select
        id={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
          hasError
            ? 'border-red-500 focus:ring-red-500'
            : 'border-gray-300 focus:ring-blue-500'
        }`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hasError && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
