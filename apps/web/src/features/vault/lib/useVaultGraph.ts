import { useMemo } from 'react';
import {
  useVaultFolders,
  useVaultGraph as useVaultGraphQuery,
  buildFolderColorMap,
  filterPopulatedFolders,
  createVaultGraphSelector,
} from '@/entities/vault';

export function useVaultGraphData(activeFolderId: string | null) {
  const folderQuery = useVaultFolders();
  const graphQuery = useVaultGraphQuery();
  const folders = folderQuery.data;
  const graphData = graphQuery.data;
  const foldersFailed = folderQuery.isError && !folders;
  const graphFailed = graphQuery.isError && !graphData;

  const { selectGraph, colorMap, visibleFolders } = useMemo(() => {
    const visibleFolders = graphData
      ? filterPopulatedFolders(folders ?? [], graphData.nodes)
      : (folders ?? []);
    return {
      visibleFolders,
      colorMap: buildFolderColorMap(visibleFolders),
      selectGraph: graphData ? createVaultGraphSelector(graphData, visibleFolders) : null,
    };
  }, [folders, graphData]);
  const filteredGraph = useMemo(
    () => selectGraph?.(activeFolderId) ?? null,
    [selectGraph, activeFolderId]
  );

  return {
    folders: visibleFolders,
    isFoldersLoading: folderQuery.isLoading,
    isGraphLoading: graphQuery.isLoading,
    retryGraph:
      graphFailed || foldersFailed
        ? () => {
            if (foldersFailed) void folderQuery.refetch();
            if (graphFailed) void graphQuery.refetch();
          }
        : undefined,
    filteredGraph,
    colorMap,
  };
}
