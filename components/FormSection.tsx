import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface FormSectionProps {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  required?: boolean;
  error?: boolean;
  number?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  id,
  title,
  description,
  children,
  defaultOpen = false,
  required = false,
  error = false,
  number,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      id={id}
      className={`border rounded-lg mb-4 overflow-hidden transition-colors ${
        error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
      }`}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          {isOpen ? (
            <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
          ) : (
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
          )}
          <h3 className="font-semibold text-gray-800">
            {number && <span className="text-sky-600 mr-1">{number}</span>}
            {title}
          </h3>
          {required && <span className="text-red-500">*</span>}
        </div>
      </button>

      {isOpen && (
        <div className="px-4 pb-4 border-t border-gray-100">
          {description && <p className="text-sm text-gray-600 mt-3 mb-4">{description}</p>}
          <div className="mt-4">{children}</div>
        </div>
      )}
    </div>
  );
};
