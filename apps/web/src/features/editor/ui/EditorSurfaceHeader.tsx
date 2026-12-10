'use client';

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
  return (
    <div className="border-b border-surface-200 bg-white/95 backdrop-blur-sm">
      <div className="flex flex-col gap-3 px-4 py-4 sm:px-6">
        {isUploading && <p role="status" className="text-sm text-surface-600">이미지 업로드 중</p>}
        <TiptapToolbar buttons={primaryButtons} testId="post-editor-toolbar" />
        <TiptapToolbar buttons={blockButtons} testId="post-editor-quick-actions" />
      </div>
    </div>
  );
}
