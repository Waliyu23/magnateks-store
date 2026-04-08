'use client';

import { ImagePlus, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  value?: File[];
  onChange?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  primaryIndex?: number;
  onPrimaryIndexChange?: (index: number) => void;
  showPrimarySelector?: boolean;
  className?: string;
}

export function FileUpload({
  value = [],
  onChange,
  accept = 'image/*',
  multiple = true,
  maxFiles = 8,
  primaryIndex = 0,
  onPrimaryIndexChange,
  showPrimarySelector = false,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>(() => value.map((file) => URL.createObjectURL(file)));

  const handleSelect = (files: FileList | null) => {
    if (!files) return;

    const selected = Array.from(files);
    const next = [...value, ...selected].slice(0, maxFiles);

    previews.forEach((url) => URL.revokeObjectURL(url));
    const nextPreviews = next.map((file) => URL.createObjectURL(file));

    setPreviews(nextPreviews);
    onChange?.(next);

    if (!onPrimaryIndexChange) return;
    if (next.length === 0) {
      onPrimaryIndexChange(0);
      return;
    }

    onPrimaryIndexChange(primaryIndex >= 0 && primaryIndex < next.length ? primaryIndex : 0);
  };

  const removeAt = (index: number) => {
    const next = value.filter((_, i) => i !== index);
    const nextPreviews = previews.filter((_, i) => i !== index);

    const removed = previews[index];
    if (removed) URL.revokeObjectURL(removed);

    setPreviews(nextPreviews);
    onChange?.(next);

    if (!onPrimaryIndexChange) return;
    if (next.length === 0) {
      onPrimaryIndexChange(0);
      return;
    }

    if (index === primaryIndex) {
      onPrimaryIndexChange(0);
      return;
    }

    if (index < primaryIndex) {
      onPrimaryIndexChange(primaryIndex - 1);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-sm text-gray-600 hover:border-primary-500 hover:text-primary-600"
      >
        <ImagePlus className="h-5 w-5" />
        Upload image{multiple ? 's' : ''}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleSelect(e.target.files);
          e.currentTarget.value = '';
        }}
      />

      {previews.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {previews.map((preview, index) => (
            <div key={`${preview}-${index}`} className="relative overflow-hidden rounded-md border border-gray-200">
              <div className="relative aspect-square">
                <Image src={preview} alt={`Upload ${index + 1}`} fill className="object-cover" />
              </div>

              {showPrimarySelector ? (
                <button
                  type="button"
                  onClick={() => onPrimaryIndexChange?.(index)}
                  className={`absolute bottom-1 left-1 rounded px-2 py-0.5 text-xs font-semibold ${
                    primaryIndex === index
                      ? 'bg-primary-500 text-white'
                      : 'bg-black/60 text-white hover:bg-black/80'
                  }`}
                >
                  {primaryIndex === index ? 'Main' : 'Set Main'}
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => removeAt(index)}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                aria-label="Remove image"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <p className="text-xs text-gray-500">Max {maxFiles} file(s). Recommended size: 1000x1000.</p>
    </div>
  );
}

export default FileUpload;
