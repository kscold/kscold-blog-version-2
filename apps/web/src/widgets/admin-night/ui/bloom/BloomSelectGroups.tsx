'use client';

import { useId } from 'react';
import { type AdminNightOption } from '@/widgets/admin-night/lib/adminNight';

export function OptionButtonGroup({
  title,
  options,
  value,
  onChange,
  error,
  required = false,
}: {
  title: string;
  options: AdminNightOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
}) {
  const errorId = useId();
  return (
    <div
      role="group"
      aria-label={title}
      aria-describedby={error ? errorId : undefined}
      data-invalid={error ? 'true' : undefined}
      className="scroll-mt-24 space-y-2"
    >
      <p className="text-sm font-bold text-surface-900">
        {title} {required && <span className="text-primary-800">*</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <button
            key={option.value}
            type="button"
            title={option.description}
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={`min-h-11 rounded-full border px-3 py-2 text-sm font-semibold transition-colors active:opacity-75 focus-visible:outline-2 focus-visible:outline-primary-700 ${
              value === option.value
                ? 'border-surface-900 bg-surface-900 text-white'
                : error
                  ? 'border-rose-500 bg-rose-50 text-surface-900 hover:border-rose-600'
                  : 'border-surface-200 bg-surface-50 text-surface-900 hover:border-surface-500/85'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {value && (
        <p className="text-xs leading-5 text-surface-600">
          {options.find(option => option.value === value)?.description}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-bold text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function MultiSelectGrid({
  title,
  options,
  values,
  onToggle,
  error,
  required = false,
}: {
  title: string;
  options: AdminNightOption[];
  values: string[];
  onToggle: (value: string) => void;
  error?: string;
  required?: boolean;
}) {
  const errorId = useId();
  return (
    <div
      role="group"
      aria-label={title}
      aria-describedby={error ? errorId : undefined}
      data-invalid={error ? 'true' : undefined}
      className="scroll-mt-24 space-y-2"
    >
      <p className="text-sm font-bold text-surface-900">
        {title} {required && <span className="text-primary-800">*</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map(option => {
          const selected = values.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              title={option.description}
              onClick={() => onToggle(option.value)}
              aria-pressed={selected}
              className={`min-h-11 rounded-full border px-3 py-2 text-sm font-semibold transition-colors active:opacity-75 focus-visible:outline-2 focus-visible:outline-primary-700 ${
                selected
                  ? 'border-primary-800 bg-primary-50 text-primary-900'
                  : error
                    ? 'border-rose-500 bg-rose-50 text-surface-900 hover:border-rose-600'
                    : 'border-surface-200 bg-surface-50 text-surface-900 hover:border-surface-500/85'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className="text-xs font-bold text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
