import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GraphLink, GraphNode } from '@/shared/model/types/vault';

function nodeId(node: GraphLink['source']) {
  return typeof node === 'object' ? node.id : node;
}

function adjacentNodes(links: GraphLink[]) {
  const map = new Map<string, Set<string>>();
  function add(from: string, to: string) {
    if (!map.has(from)) map.set(from, new Set());
    map.get(from)!.add(to);
  }
  for (const link of links) {
    const source = nodeId(link.source);
    const target = nodeId(link.target);
    add(source, target);
    add(target, source);
  }
  return map;
}

export function useVaultGraphHover(links: GraphLink[], animate: boolean) {
  const [hoverNode, updateHover] = useState<GraphNode | null>(null);
  const [showParticles, setShowParticles] = useState(false);
  const setHoverNode = useCallback((node: GraphNode | null) => {
    updateHover(node);
    setShowParticles(!!node);
  }, []);

  // 입자가 한 차례 지나가면 연결 강조만 남겨 엔진을 유휴 상태로 돌린다.
  useEffect(() => {
    if (!hoverNode || !animate) return;
    const timer = window.setTimeout(() => setShowParticles(false), 4200);
    return () => window.clearTimeout(timer);
  }, [hoverNode, animate]);

  const adjacency = useMemo(() => adjacentNodes(links), [links]);
  const connectedIds = useMemo(
    () => (hoverNode ? (adjacency.get(hoverNode.id) ?? new Set<string>()) : null),
    [adjacency, hoverNode]
  );
  const degree = connectedIds?.size ?? 0;
  const getHoveredLinkParticleCount = useCallback(
    (link: GraphLink) => {
      if (!showParticles || !animate || !hoverNode || degree > 80) return 0;
      if (nodeId(link.source) !== hoverNode.id && nodeId(link.target) !== hoverNode.id) return 0;
      if (degree > 40) return 1;
      if (degree > 16) return 2;
      return 4;
    },
    [hoverNode, degree, animate, showParticles]
  );

  return { hoverNode, setHoverNode, connectedIds, getHoveredLinkParticleCount };
}
