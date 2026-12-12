'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { usePerformanceMode } from '@/shared/model/usePerformanceMode';

export function useVaultNoteLayout(initialSlug?: string) {
  const params = useParams();
  const router = useRouter();
  const slug = initialSlug || (params.slug as string);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { isDesktopViewport: isDesktop } = usePerformanceMode();

  const handleFolderSelect = (folderId: string | null) => {
    setActiveFolderId(folderId);
    if (!isDesktop) {
      setIsMobileOpen(false);
    }
    router.push(folderId ? `/vault?folder=${folderId}` : '/vault');
  };

  return {
    activeFolderId,
    handleFolderSelect,
    isDesktop,
    isMobileOpen,
    setActiveFolderId,
    setIsMobileOpen,
    slug,
  };
}
