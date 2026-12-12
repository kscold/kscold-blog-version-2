'use client';

import type { KeyboardEvent, ReactNode } from 'react';

function moveTable(event: KeyboardEvent<HTMLDivElement>) {
  if (
    event.target !== event.currentTarget ||
    event.defaultPrevented ||
    event.nativeEvent.isComposing
  )
    return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

  const table = event.currentTarget;
  if (table.scrollWidth <= table.clientWidth) return;
  event.preventDefault();
  table.scrollLeft += event.key === 'ArrowLeft' ? -80 : 80;
}

export function MarkdownTable({ children, surface }: { children: ReactNode; surface: string }) {
  return (
    <div
      role="region"
      aria-label="본문 표"
      tabIndex={0}
      onKeyDown={moveTable}
      className={`not-prose my-8 overflow-x-auto rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 ${surface}`}
    >
      <table className="m-0 w-full border-separate border-spacing-0 text-sm leading-6">
        {children}
      </table>
    </div>
  );
}
