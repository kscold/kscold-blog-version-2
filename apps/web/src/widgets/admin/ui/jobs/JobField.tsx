import type { ReactNode } from 'react';
import { koreanTime } from '../../lib/jobDates';

export const inputClass =
  'block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-surface-400 bg-white px-3 py-2 text-sm font-normal text-surface-900 [&:is(select)]:flex items-center justify-between';
export const action =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-bold text-surface-700 hover:bg-surface-100 disabled:opacity-50';

export function Field({
  name,
  children,
  wide = false,
}: {
  name: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label
      className={`grid min-w-0 content-start gap-1.5 text-sm font-semibold text-surface-700 ${wide ? 'sm:col-span-2' : ''}`}
    >
      {name}
      {children}
    </label>
  );
}

interface DateProps {
  name: string;
  value: string;
  set: (value: string) => void;
  required?: boolean;
  max?: string;
}
export function JobDateField({ name, value, set, required, max }: DateProps) {
  const [date, time = ''] = value.split('T');
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-3 sm:col-span-2">
      <Field name={name}>
        <input
          type="date"
          className={inputClass}
          required={required}
          max={max}
          value={date}
          onChange={e => set(e.target.value && time ? e.target.value + 'T' + time : e.target.value)}
        />
      </Field>
      <Field name="시각 (선택)">
        <input
          type="time"
          aria-label={name + ' 시각'}
          className={inputClass + ' disabled:bg-surface-50'}
          disabled={!date}
          value={time}
          onChange={e => set(e.target.value ? date + 'T' + e.target.value : date)}
        />
      </Field>
    </div>
  );
}

export function Verification({ name, value, set }: Pick<DateProps, 'name' | 'value' | 'set'>) {
  const today = koreanTime().slice(0, 10);
  return (
    <div className="flex min-w-0 items-end gap-1.5 sm:col-span-2">
      <div className="min-w-0 flex-1">
        <Field name={name}>
          <input
            className={inputClass}
            type="date"
            max={today}
            value={value}
            onChange={event => set(event.target.value)}
          />
        </Field>
      </div>
      <button
        type="button"
        className="min-h-11 shrink-0 rounded-lg bg-surface-100 px-2.5 text-xs font-bold text-surface-800 hover:bg-surface-200"
        onClick={() => set(today)}
      >
        {name === '공고 확인일' ? '오늘 확인' : '오늘로 지정'}
      </button>
    </div>
  );
}

export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 gap-3 border-b border-surface-200 pb-5 sm:grid-cols-2">
      <h3 className="text-base font-bold text-surface-900 sm:col-span-2">{title}</h3>
      {children}
    </section>
  );
}
