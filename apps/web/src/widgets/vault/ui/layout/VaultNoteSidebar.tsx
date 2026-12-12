'use client';

import { VaultSidebarFrame } from '@/widgets/vault/ui/VaultSidebarFrame';
import { VaultFolderTree } from '@/widgets/vault/ui/VaultFolderTree';
import { VaultFolder } from '@/shared/model/types/vault';

interface VaultNoteSidebarProps {
  activeFolderId: string | null;
  activeNoteSlug?: string;
  folders: VaultFolder[];
  isDesktop: boolean;
  isFoldersLoading: boolean;
  isMobileOpen: boolean;
  isTouchDevice: boolean;
  onFolderSelect: (folderId: string | null) => void;
  onClose: () => void;
}

export function VaultNoteSidebar({
  activeFolderId,
  activeNoteSlug,
  folders,
  isDesktop,
  isFoldersLoading,
  isMobileOpen,
  isTouchDevice,
  onFolderSelect,
  onClose,
}: VaultNoteSidebarProps) {
  const shouldRenderFolderTree = isDesktop || isMobileOpen;

  return (
    <VaultSidebarFrame
      isDesktop={isDesktop}
      isMobileOpen={isMobileOpen}
      isTouchDevice={isTouchDevice}
    >
      <div className="flex-1 space-y-6 p-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] lg:p-6 lg:pb-6">
        <div>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-surface-700 dark:text-surface-200">
              Vault 목록
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="목록 닫기"
              className="lg:hidden flex size-11 items-center justify-center rounded-lg text-surface-600 dark:text-surface-300 transition hover:bg-surface-100 hover:text-surface-900 dark:hover:bg-surface-800 dark:hover:text-white"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {shouldRenderFolderTree &&
            (isFoldersLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-surface-200/50 rounded-full w-2/3" />
                <div className="h-4 bg-surface-200/50 rounded-full w-1/2" />
              </div>
            ) : (
              <VaultFolderTree
                folders={folders}
                activeFolderId={activeFolderId}
                activeNoteSlug={activeNoteSlug}
                onFolderSelect={onFolderSelect}
              />
            ))}
        </div>
      </div>
    </VaultSidebarFrame>
  );
}
