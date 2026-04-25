import React from 'react';

interface TextAreaProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  rows?: number;
  maxLength?: number;
  showCount?: boolean;
  className?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  helpText,
  rows = 4,
  maxLength,
  showCount = false,
  className = '',
}) => {
  const charCount = value.length;

  return (
    <div className={`mb-4 ${className}`}>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        maxLength={maxLength}
        className={`
          w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2
          ${error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-sky-500'}
        `}
      />
      <div className="flex justify-between mt-1">
        {helpText && <p className="text-xs text-gray-500">{helpText}</p>}
        {showCount && maxLength && (
          <p className={`text-xs ${charCount > maxLength * 0.9 ? 'text-yellow-600' : 'text-gray-500'}`}>
            {charCount} / {maxLength}
          </p>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};
