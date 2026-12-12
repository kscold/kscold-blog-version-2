'use client';

import { VaultGraphError } from './graph/VaultGraphError';
import { ArrowLeft } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useUiStore } from '@/shared/model/uiStore';
import { usePerformanceMode } from '@/shared/model/usePerformanceMode';
import { graphCounts } from '../lib/graphCounts';
import { ClientVaultGraph } from './ClientVaultGraph';
import { VaultGraphSidebar } from './VaultGraphSidebar';
import { VaultMobileListButton } from './VaultMobileListButton';
import { VaultMobileToolbar } from './VaultMobileToolbar';
import { useVaultGraphData } from '@/features/vault';
import { findFolderById } from '@/entities/vault';
import { GraphPanelSkeleton } from '@/shared/ui/RouteSkeletons';

export function VaultGraphLayout() {
  const { theme } = useUiStore();
  const { isTouchDevice, allowRichEffects, isDesktopViewport: isDesktop } = usePerformanceMode();
  const useSolidSurface = isTouchDevice || !allowRichEffects;
  const searchParams = useSearchParams();
  const initialFolder = searchParams.get('folder');
  const [activeFolderId, setActiveFolderId] = useState<string | null>(initialFolder);
  const [hoverFolderId, setHoverFolderId] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { folders, isFoldersLoading, isGraphLoading, retryGraph, filteredGraph, colorMap } =
    useVaultGraphData(activeFolderId);
  const meta = useMemo(
    () => (filteredGraph?.nodes.length ? graphCounts(filteredGraph) : undefined),
    [filteredGraph]
  );
  const activeFolder = activeFolderId ? findFolderById(folders, activeFolderId) : null;

  if (!retryGraph && !isFoldersLoading && activeFolderId && !activeFolder) {
    setActiveFolderId(null);
  }

  return (
    <div className="absolute inset-0 flex overflow-hidden bg-transparent lg:p-4 lg:gap-4">
      {isMobileOpen && (
        <div
          className={`fixed inset-0 z-45 lg:hidden ${useSolidSurface ? 'bg-surface-900/25' : 'bg-surface-900/20 backdrop-blur-sm'}`}
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <VaultGraphSidebar
        isMobileOpen={isMobileOpen}
        isDesktop={isDesktop}
        isTouchDevice={useSolidSurface}
        folders={folders}
        isFoldersLoading={isFoldersLoading}
        activeFolderId={activeFolderId}
        activeFolderParentId={activeFolder?.parent ?? null}
        activeFolderName={activeFolder?.name ?? ''}
        onFolderSelect={id => {
          setActiveFolderId(id);
          if (!isDesktop) setIsMobileOpen(false);
        }}
        onFolderHover={isTouchDevice ? undefined : setHoverFolderId}
        onClose={() => setIsMobileOpen(false)}
      />

      <div className="flex-1 relative w-full h-full min-w-0 flex flex-col">
        <VaultMobileToolbar
          label={activeFolderId ? (activeFolder?.name ?? '폴더') : '전체 Vault'}
          meta={meta}
          showFolderButton={false}
          onOpenFolders={() => setIsMobileOpen(true)}
        />

        {activeFolderId && (
          <div className="absolute top-4 left-4 z-10 hidden lg:block">
            <button
              onClick={() => {
                setActiveFolderId(activeFolder?.parent ?? null);
              }}
              className={`px-4 py-2 rounded-full border text-surface-600 dark:text-surface-300 hover:text-surface-900 dark:hover:text-white text-sm font-bold flex items-center gap-2 shadow-xs transition-all ${useSolidSurface ? 'bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-800' : 'bg-surface-50/80 dark:bg-surface-900/80 border-surface-200 dark:border-surface-800 backdrop-blur-xl hover:scale-105'}`}
            >
              <ArrowLeft size={16} aria-hidden />
              <span>상위 폴더로</span>
            </button>
          </div>
        )}

        <div className="relative min-h-0 flex-1">
          {isGraphLoading || isFoldersLoading ? (
            <GraphPanelSkeleton />
          ) : retryGraph ? (
            <VaultGraphError onRetry={retryGraph} />
          ) : filteredGraph && filteredGraph.nodes.length > 0 ? (
            <div
              className={`w-full h-full flex flex-col overflow-hidden lg:rounded-3xl border-0 lg:border ${useSolidSurface ? 'bg-white dark:bg-surface-950 lg:shadow-xs border-surface-200 dark:border-surface-800' : 'bg-white/40 dark:bg-surface-950/40 backdrop-blur-md lg:shadow-xs border-surface-200/50 dark:border-surface-800/50'}`}
            >
              <ClientVaultGraph
                graphData={filteredGraph}
                folderColorMap={colorMap}
                onFolderClick={setActiveFolderId}
                theme={theme}
                highlightFolderId={hoverFolderId}
              />
            </div>
          ) : (
            <div
              className={`text-surface-500 w-full h-full flex flex-col items-center justify-center lg:rounded-3xl border-0 lg:border ${useSolidSurface ? 'bg-white dark:bg-surface-950 border-surface-200 dark:border-surface-800' : 'bg-white/40 dark:bg-surface-950/40 backdrop-blur-md border-surface-200/50 dark:border-surface-800/50'}`}
            >
              <p className="text-sm font-semibold text-surface-700 dark:text-surface-200">
                표시할 노트가 없습니다.
              </p>
              <p className="mt-2 text-center text-sm leading-5 text-surface-600 dark:text-surface-300">
                상위 폴더에서 다른 Vault 노트를 선택해 주세요.
              </p>
            </div>
          )}
        </div>
      </div>
      <VaultMobileListButton onClick={() => setIsMobileOpen(true)} />
    </div>
  );
}
