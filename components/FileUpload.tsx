import React, { useState, useRef } from 'react';
import { Upload, X, FileImage, FileText } from 'lucide-react';

interface FileUploadProps {
  label: string;
  name: string;
  value?: string; // base64 string
  onChange: (base64: string | undefined) => void;
  accept?: string;
  maxSize?: number; // in MB
  required?: boolean;
  error?: string;
  helpText?: string;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  name,
  value,
  onChange,
  accept = 'image/*',
  maxSize = 2, // 2MB default
  required = false,
  error,
  helpText,
  className = '',
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      setFileError(`Ukuran file terlalu besar. Maksimum ${maxSize}MB.`);
      return;
    }

    // Check file type
    if (accept && !file.type.match(accept.replace('*', '.*'))) {
      setFileError('Tipe file tidak didukung.');
      return;
    }

    setFileError(undefined);

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      onChange(reader.result as string);
    };
    reader.onerror = () => {
      setFileError('Gagal membaca file.');
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragIn = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setDragActive(true);
    }
  };

  const handleDragOut = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    onChange(undefined);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    setFileError(undefined);
  };

  const isImage = value?.startsWith('data:image/');

  return (
    <div className={`mb-4 ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {value ? (
        <div className="relative border border-gray-300 rounded-lg p-2 bg-gray-50">
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1 bg-red-100 hover:bg-red-200 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-red-600" />
          </button>
          {isImage ? (
            <img
              src={value}
              alt="Preview"
              className="max-h-48 mx-auto rounded"
            />
          ) : (
            <div className="flex items-center gap-2 p-2">
              <FileText className="w-8 h-8 text-gray-400" />
              <span className="text-sm text-gray-600 truncate">File uploaded</span>
            </div>
          )}
        </div>
      ) : (
        <div
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer
            ${dragActive ? 'border-sky-500 bg-sky-50' : 'border-gray-300 hover:border-gray-400'}
          `}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            id={name}
            name={name}
            accept={accept}
            onChange={handleChange}
            className="hidden"
          />
          <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-600">
            Klik untuk upload atau drag & drop file
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Maksimum {maxSize}MB. {accept && `Format: ${accept}`}
          </p>
        </div>
      )}

      {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
      {(error || fileError) && <p className="mt-1 text-xs text-red-500">{error || fileError}</p>}
    </div>
  );
};
