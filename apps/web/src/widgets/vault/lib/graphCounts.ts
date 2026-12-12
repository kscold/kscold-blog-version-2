import type { GraphData } from '@/shared/model/types/vault';

export function graphCounts(graph: GraphData) {
  const folders = graph.nodes.reduce((count, node) => count + (node.isFolder ? 1 : 0), 0);
  const notes = graph.nodes.length - folders;
  return [folders && `폴더 ${folders}`, notes && `노트 ${notes}`, `연결 ${graph.links.length}`]
    .filter(Boolean)
    .join(' · ');
}
