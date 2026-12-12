'use client';

import { useId, useRef, useState } from 'react';
import { ChevronUp, Ellipsis } from 'lucide-react';
import type { ToolbarButtonConfig } from '@/features/editor/model/tiptapToolbar';
import { TiptapToolbar } from '@/features/editor/ui/TiptapToolbar';

interface EditorSurfaceHeaderProps {
  isUploading: boolean;
  primaryButtons: ToolbarButtonConfig[];
  blockButtons: ToolbarButtonConfig[];
}

export function EditorSurfaceHeader({
  isUploading,
  primaryButtons,
  blockButtons,
}: EditorSurfaceHeaderProps) {
  const [expanded, setExpanded] = useState(false);
  const extraId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const label = expanded ? '편집 도구 접기' : '편집 도구 더보기';

  return (
    <div
      data-testid="post-editor-toolbar"
      className="sticky top-16 z-10 border-b border-surface-200 bg-surface-50 sm:static"
      onKeyDown={event => {
        if (event.key === 'Escape' && expanded && toggle.current?.getClientRects().length) {
          setExpanded(false);
          toggle.current.focus({ preventScroll: true });
        }
      }}
    >
      <div className="flex flex-col gap-1 p-2 sm:px-3">
        {isUploading && (
          <p role="status" className="text-sm text-surface-600">
            이미지 업로드 중
          </p>
        )}
        <div className="flex items-center justify-between gap-1 sm:hidden">
          <TiptapToolbar buttons={primaryButtons} compact="shortcuts" />
          <button
            ref={toggle}
            type="button"
            title={label}
            aria-label={label}
            aria-controls={extraId}
            aria-expanded={expanded}
            onMouseDown={event => event.preventDefault()}
            onClick={() => setExpanded(open => !open)}
            className="grid size-11 shrink-0 place-items-center rounded-md text-surface-800 hover:bg-surface-200 active:bg-surface-300 focus-visible:outline-2 focus-visible:outline-sky-700 aria-expanded:bg-surface-200"
          >
            {expanded ? <ChevronUp size={18} aria-hidden /> : <Ellipsis size={19} aria-hidden />}
          </button>
        </div>
        <div
          id={extraId}
          className={`${expanded ? 'flex' : 'hidden'} max-h-[40dvh] flex-col gap-1 overflow-y-auto sm:flex sm:max-h-none sm:overflow-visible`}
        >
          <TiptapToolbar buttons={primaryButtons} compact="extra" />
          <TiptapToolbar buttons={blockButtons} testId="post-editor-quick-actions" />
        </div>
      </div>
    </div>
  );
}
