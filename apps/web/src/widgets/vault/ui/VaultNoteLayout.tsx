'use client';

import { useCallback, useEffect, useState } from 'react';
import { useUiStore } from '@/shared/model/uiStore';
import { usePerformanceMode } from '@/shared/model/usePerformanceMode';
import { useVaultNoteData } from '@/features/vault';
import { useVaultNoteLayout } from '@/widgets/vault/model/useVaultNoteLayout';
import { VaultNoteSidebar } from '@/widgets/vault/ui/layout/VaultNoteSidebar';
import { VaultNoteMainPanel } from '@/widgets/vault/ui/layout/VaultNoteMainPanel';
import { VaultMobileListButton } from '@/widgets/vault/ui/VaultMobileListButton';
import type { VaultNote } from '@/shared/model/types/vault';

interface VaultNoteLayoutProps {
  slug?: string;
  initialNote?: VaultNote;
  initialTitleSlugMap?: Record<string, string>;
}

export function VaultNoteLayout({
  slug: initialSlug,
  initialNote,
  initialTitleSlugMap,
}: VaultNoteLayoutProps) {
  const [shouldLoadGraph, setShouldLoadGraph] = useState(false);
  const { theme } = useUiStore();
  const { isTouchDevice, allowRichEffects } = usePerformanceMode();
  const useSolidSurface = isTouchDevice || !allowRichEffects;
  const {
    activeFolderId,
    handleFolderSelect,
    isDesktop,
    isMobileOpen,
    setActiveFolderId,
    setIsMobileOpen,
    slug,
  } = useVaultNoteLayout(initialSlug);
  const {
    note,
    backlinks,
    folders,
    isNoteLoading,
    isFoldersLoading,
    isError,
    localGraph,
    retryGraph,
    colorMap,
    titleSlugMap,
  } = useVaultNoteData(slug, { initialNote, initialTitleSlugMap, shouldLoadGraph });

  const handleGraphNearViewport = useCallback(() => {
    setShouldLoadGraph(true);
  }, []);

  useEffect(() => {
    if (note?.folderId) {
      setActiveFolderId(note.folderId);
    }
  }, [note?.folderId, setActiveFolderId]);

  if (isError) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-xl font-bold text-surface-700 dark:text-surface-200">Vault</h1>
          <p className="text-surface-500">노트를 불러오지 못했어요.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex overflow-hidden bg-transparent lg:p-4 lg:gap-4">
      {isMobileOpen && (
        <div
          className={`fixed inset-0 z-45 lg:hidden ${useSolidSurface ? 'bg-surface-900/25' : 'bg-surface-900/20 backdrop-blur-sm'}`}
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <VaultNoteSidebar
        activeFolderId={activeFolderId}
        folders={folders}
        isDesktop={isDesktop}
        isFoldersLoading={isFoldersLoading}
        isMobileOpen={isMobileOpen}
        isTouchDevice={useSolidSurface}
        activeNoteSlug={note?.slug}
        onFolderSelect={handleFolderSelect}
        onClose={() => setIsMobileOpen(false)}
      />
      <VaultNoteMainPanel
        backlinks={backlinks}
        colorMap={colorMap}
        isNoteLoading={isNoteLoading}
        isTouchDevice={useSolidSurface}
        localGraph={localGraph}
        retryGraph={retryGraph}
        note={note}
        onOpenFolders={() => setIsMobileOpen(true)}
        onFolderClick={setActiveFolderId}
        onGraphNearViewport={handleGraphNearViewport}
        theme={theme}
        titleSlugMap={titleSlugMap}
      />

      <VaultMobileListButton onClick={() => setIsMobileOpen(true)} />
    </div>
  );
}
