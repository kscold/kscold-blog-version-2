import { useMemo } from 'react';
import {
  buildFolderColorMap,
  buildVaultTitleSlugMap,
  extractVaultWikiLinkTitles,
  getLocalGraph,
  useVaultBacklinks,
  useVaultFolders,
  useVaultGraph,
  useVaultNote as useVaultNoteQuery,
  useVaultTitleIndex,
} from '@/entities/vault';
import type { VaultNote } from '@/shared/model/types/vault';

interface UseVaultNoteDataOptions {
  initialNote?: VaultNote;
  initialTitleSlugMap?: Record<string, string>;
  shouldLoadGraph?: boolean;
}

export function useVaultNoteData(slug: string, options: UseVaultNoteDataOptions = {}) {
  const { initialNote, initialTitleSlugMap, shouldLoadGraph = false } = options;
  const { data: note, isLoading: isNoteLoading, isError } = useVaultNoteQuery(slug, initialNote);
  const { data: backlinks } = useVaultBacklinks(note?.id || '');
  const { data: folders, isLoading: isFoldersLoading } = useVaultFolders();
  const graphQuery = useVaultGraph(shouldLoadGraph);
  const graphData = graphQuery.data;
  const content = note?.content ?? '';
  const links = useMemo(() => extractVaultWikiLinkTitles(content), [content]);
  const { data: titleIndex } = useVaultTitleIndex(links.size > 0);
  const titleSlugMap = useMemo(() => {
    if (!titleIndex || !links.size) return initialTitleSlugMap ?? {};
    return buildVaultTitleSlugMap(titleIndex, links);
  }, [links, titleIndex, initialTitleSlugMap]);
  const colorMap = useMemo(() => buildFolderColorMap(folders ?? []), [folders]);
  const localGraph = useMemo(() => {
    if (!shouldLoadGraph || !graphData || !note) return null;
    return getLocalGraph(graphData, note, backlinks ?? []);
  }, [shouldLoadGraph, graphData, note, backlinks]);

  return {
    note,
    backlinks: backlinks || [],
    folders: folders || [],
    isNoteLoading,
    isFoldersLoading,
    isError,
    localGraph,
    retryGraph:
      shouldLoadGraph && graphQuery.isError && !graphData
        ? () => void graphQuery.refetch()
        : undefined,
    colorMap,
    titleSlugMap,
  };
}
