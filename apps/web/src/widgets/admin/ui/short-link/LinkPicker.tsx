'use client';

import { useEffect, useRef, useState } from 'react';
import type { ShortLink } from '@/features/short-link';

interface LinkPickerProps {
  links: ShortLink[];
  value: string;
  onChange: (code: string) => void;
}

/** 분석할 주소를 고른다. 기본 select는 운영체제마다 좁게 열려 글자가 깨져서 직접 그린다. */
export function LinkPicker({ links, value, onChange }: LinkPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = links.find(link => link.code === value);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !rootRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [isOpen]);

  const choose = (code: string) => {
    onChange(code);
    setIsOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(open => !open)}
        className="flex min-w-[180px] items-center justify-between gap-3 whitespace-nowrap rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm text-surface-800"
      >
        <span className="truncate">{selected ? `/go/${selected.code}` : '전체 주소'}</span>
        <span aria-hidden="true" className="text-xs text-surface-400">
          ▾
        </span>
      </button>
      {isOpen && (
        <ul
          role="listbox"
          className="absolute right-0 z-20 mt-2 max-h-80 w-72 max-w-[calc(100vw-32px)] overflow-y-auto rounded-xl border border-surface-200 bg-white p-1 shadow-lg"
        >
          {[{ code: '', label: '모든 주소 합계' }, ...links].map(link => (
            <li key={link.code || 'all'}>
              <button
                type="button"
                role="option"
                aria-selected={value === link.code}
                onClick={() => choose(link.code)}
                className={`flex w-full flex-col items-start rounded-lg px-3 py-2 text-left ${
                  value === link.code ? 'bg-surface-100' : 'hover:bg-surface-50'
                }`}
              >
                <span className="whitespace-nowrap font-mono text-sm font-bold text-surface-900">
                  {link.code ? `/go/${link.code}` : '전체 주소'}
                </span>
                <span className="w-full truncate text-xs text-surface-500">{link.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
