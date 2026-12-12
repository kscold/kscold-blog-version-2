'use client';

import { openAgentChat } from '@/features/chat';
import { FolderOpen, MessageCircleMore } from 'lucide-react';

interface VaultMobileToolbarProps {
  label: string;
  meta?: string;
  flush?: boolean;
  showFolderButton?: boolean;
  onOpenFolders: () => void;
}

export function VaultMobileToolbar({
  label,
  meta,
  flush = false,
  showFolderButton = true,
  onOpenFolders,
}: VaultMobileToolbarProps) {
  return (
    <div
      className={`lg:hidden sticky top-0 z-30 mb-5 flex items-center gap-2 border-b border-surface-200/80 bg-white/95 px-4 py-2.5 backdrop-blur-xl dark:border-surface-800 dark:bg-surface-950/95 ${flush ? '-mx-4 -mt-4 sm:-mx-6 sm:-mt-6 sm:px-6' : ''}`}
    >
      {showFolderButton && (
        <button
          type="button"
          onClick={onOpenFolders}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-surface-200 bg-white px-3 text-xs font-bold text-surface-700 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors active:bg-surface-600 active:text-white dark:border-surface-800 dark:bg-surface-900 dark:text-surface-200"
        >
          <FolderOpen size={17} aria-hidden />
          <span>목록</span>
        </button>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-surface-900 dark:text-white">{label}</p>
        {meta && <p className="truncate text-xs text-surface-600 dark:text-surface-300">{meta}</p>}
      </div>

      <button
        type="button"
        aria-haspopup="dialog"
        onClick={event => openAgentChat(event.currentTarget)}
        aria-label="AI Agent에게 Vault 질문하기"
        className="flex h-11 shrink-0 items-center justify-center rounded-lg bg-surface-900 px-3 text-white shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors active:bg-surface-600 active:text-white dark:bg-white dark:text-surface-900"
      >
        <MessageCircleMore size={18} aria-hidden />
        <span className="ml-1.5 text-xs font-bold">AI</span>
      </button>
    </div>
  );
}
