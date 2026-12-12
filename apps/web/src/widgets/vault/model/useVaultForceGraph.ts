import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMeasure } from 'react-use';
import { ForceGraphMethods, NodeObject } from 'react-force-graph-2d';
import { GraphNode, GraphData, GraphLink } from '@/shared/model/types/vault';
import { usePerformanceMode } from '@/shared/model/usePerformanceMode';
import { useGraphZoom } from './useGraphZoom';
import { useVaultGraphHover } from './useVaultGraphHover';
import { useVaultGraphPainter } from './useVaultGraphPainter';
import { configureForces, renderNodeHitArea } from '../lib/graphForceConfig';
import { createStarfield, renderStarfield, type ParallaxStar } from '../lib/graphStarfield';
import { type Ripple } from '../ui/graph/VaultGraphRipples';

interface UseVaultForceGraphParams {
  graphData: GraphData;
  activeNodeSlug?: string;
  onNodeClick?: (slug: string) => void;
  onFolderClick?: (folderId: string) => void;
  folderColorMap?: Record<string, string>;
  theme?: 'light' | 'dark' | 'system';
  /** 사이드바에서 호버 중인 폴더 — 해당 폴더만 스포트라이트 */
  highlightFolderId?: string | null;
}

export function useVaultForceGraph({
  graphData,
  activeNodeSlug,
  onNodeClick,
  onFolderClick,
  folderColorMap = {},
  theme = 'dark',
  highlightFolderId = null,
}: UseVaultForceGraphParams) {
  const fgRef = useRef<ForceGraphMethods | undefined>(undefined);
  const router = useRouter();
  const [containerRef, { width, height }] = useMeasure<HTMLDivElement>();
  const [isGraphHovered, setIsGraphHovered] = useState(false);
  const { reduceVisualEffects, isTouchDevice, supportsHover } = usePerformanceMode();
  const reducedGraphEffects = reduceVisualEffects || isTouchDevice;

  const gData = useMemo(() => {
    return {
      nodes: graphData.nodes.map((n: GraphNode) => ({
        ...n,
        val: n.val ?? (n.size ? n.size * 2 : 4),
      })),
      links: graphData.links.map((l: GraphLink) => ({ ...l })),
    };
  }, [graphData]);

  const { hoverNode, setHoverNode, connectedIds, getHoveredLinkParticleCount } = useVaultGraphHover(
    gData.links,
    isGraphHovered && !reducedGraphEffects
  );

  // 진입 페이드 — 시뮬레이션 워밍업 동안의 어수선한 첫 프레임을 가림
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 80);
    return () => clearTimeout(t);
  }, []);

  // 그래프(폴더 필터)가 바뀔 때마다 엔진 안정 후 1회 화면에 맞춰 줌
  const hasAutoFitRef = useRef(false);
  useEffect(() => {
    hasAutoFitRef.current = false;
  }, [gData]);

  const handleEngineStop = useCallback(() => {
    if (hasAutoFitRef.current || activeNodeSlug) return;
    hasAutoFitRef.current = true;
    fgRef.current?.zoomToFit(reducedGraphEffects ? 0 : 600, 80);
  }, [activeNodeSlug, reducedGraphEffects]);

  // 마우스 기울임 시차 — 데스크탑에서 커서를 움직이면 별 레이어가 깊이별로
  // 살짝 어긋나며 3D 입체감을 만든다 (캔버스 렌더 루프에서 ref만 읽으므로 무비용)
  const mouseRef = useRef({ x: 0, y: 0 });
  const handleParallaxMouse = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  }, []);

  const handleGraphMouseEnter = useCallback(() => {
    if (!supportsHover) return;
    setIsGraphHovered(true);
  }, [supportsHover]);

  const handleGraphMouseLeave = useCallback(() => {
    if (!supportsHover) return;
    setIsGraphHovered(false);
    setHoverNode(null);
    mouseRef.current = { x: 0, y: 0 };
  }, [setHoverNode, supportsHover]);

  // 포스 시뮬레이션 설정
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;
    configureForces({ fg, nodeCount: gData.nodes.length, reducedEffects: reducedGraphEffects });
  }, [gData, reducedGraphEffects]);

  // 활성 노드로 중앙 이동
  useEffect(() => {
    if (activeNodeSlug && fgRef.current && gData.nodes.length > 0) {
      const activeNode = gData.nodes.find(
        (n: GraphNode) => n.slug === activeNodeSlug
      ) as unknown as NodeObject;
      if (activeNode && activeNode.x != null && activeNode.y != null) {
        const duration = reducedGraphEffects ? 0 : 1000;
        fgRef.current.centerAt(activeNode.x, activeNode.y, duration);
        fgRef.current.zoom(1.5, duration);
      }
    }
  }, [activeNodeSlug, gData, reducedGraphEffects]);

  // 클릭 리플 — 이동/필터 액션의 출발점이 시각적으로 느껴지도록
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const rippleSeq = useRef(0);
  const nodeDragStateRef = useRef({
    isDragging: false,
    didMove: false,
    suppressClickUntil: 0,
  });

  const spawnRipple = useCallback(
    (node: NodeObject) => {
      const fg = fgRef.current;
      if (!fg || node.x == null || node.y == null) return;
      const screen = fg.graph2ScreenCoords(node.x, node.y);
      const gn = node as unknown as GraphNode;
      const color = folderColorMap[gn.folderId ?? ''] || '#6E93C4';
      const id = ++rippleSeq.current;
      setRipples(prev => [...prev, { id, x: screen.x, y: screen.y, color }]);
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== id));
      }, 650);
    },
    [folderColorMap]
  );

  const handleNodeClick = useCallback(
    (node: NodeObject) => {
      if (
        nodeDragStateRef.current.isDragging ||
        Date.now() < nodeDragStateRef.current.suppressClickUntil
      ) {
        return;
      }

      if (!reducedGraphEffects) spawnRipple(node);
      const gn = node as unknown as GraphNode;
      if (gn.isFolder && onFolderClick) {
        onFolderClick(gn.id);
      } else if (gn.slug) {
        if (onNodeClick) {
          onNodeClick(gn.slug);
        } else {
          router.push(`/vault/${gn.slug}`);
        }
      }
    },
    [onFolderClick, onNodeClick, reducedGraphEffects, router, spawnRipple]
  );

  const handleNodeDrag = useCallback((_node: NodeObject, translate: { x: number; y: number }) => {
    nodeDragStateRef.current.isDragging = true;
    if (Math.abs(translate.x) > 1 || Math.abs(translate.y) > 1) {
      nodeDragStateRef.current.didMove = true;
    }
  }, []);

  const handleNodeDragEnd = useCallback(() => {
    const didMove = nodeDragStateRef.current.didMove;
    nodeDragStateRef.current.isDragging = false;
    nodeDragStateRef.current.didMove = false;

    if (didMove) {
      nodeDragStateRef.current.suppressClickUntil = Date.now() + 250;
      fgRef.current?.d3ReheatSimulation();
    }
  }, []);

  const { zoomPct, onZoom, simplifyPaint } = useGraphZoom(
    !reducedGraphEffects && gData.links.length >= 500
  );
  const { beginFrame, nodeCanvasObject, linkCanvasObject } = useVaultGraphPainter({
    activeNodeSlug,
    hoverNode,
    connectedIds,
    highlightFolderId,
    folderColorMap,
    theme,
    reducedEffects: reducedGraphEffects,
    simplifyPaint,
  });

  // 초기 배치 중 사용자가 움직인 화면은 자동 맞춤으로 덮어쓰지 않는다.
  const keepUserView = useCallback(() => {
    hasAutoFitRef.current = true;
  }, []);

  const zoomBy = useCallback((factor: number) => {
    const fg = fgRef.current;
    if (!fg) return;
    hasAutoFitRef.current = true;
    fg.zoom(fg.zoom() * factor, 240);
  }, []);

  const zoomToFit = useCallback(() => {
    hasAutoFitRef.current = true;
    fgRef.current?.zoomToFit(420, 48);
  }, []);

  // ── 패럴랙스 별 필드 ──
  // 그래프와 같은 캔버스에서, 카메라 이동에 노드보다 "느리게" 반응하는 별을 그림.
  // 팬/줌할 때 별이 천천히 비켜나며 원근감이 생긴다 (배경이 벽지가 아니라 먼 우주가 됨).
  const starsRef = useRef<ParallaxStar[] | null>(null);

  const handleRenderStarfield = useCallback(
    (ctx: CanvasRenderingContext2D, globalScale: number) => {
      beginFrame(ctx, globalScale);
      const fg = fgRef.current;
      if (!fg) return;
      if (!starsRef.current) {
        starsRef.current = createStarfield(reducedGraphEffects);
      }
      renderStarfield(ctx, globalScale, {
        fg,
        stars: starsRef.current,
        theme,
        isGraphHovered,
        reducedEffects: reducedGraphEffects,
        mouse: mouseRef.current,
        supportsHover,
      });
    },
    [beginFrame, isGraphHovered, reducedGraphEffects, theme, supportsHover]
  );

  return {
    containerRef,
    fgRef,
    gData,
    width,
    height,
    entered,
    isGraphHovered,
    reducedGraphEffects,
    supportsHover,
    folderColorMap,
    ripples,
    zoomPct,
    handleGraphMouseEnter,
    handleGraphMouseLeave,
    handleParallaxMouse,
    handleNodeClick,
    handleNodeDrag,
    handleNodeDragEnd,
    nodeCanvasObject,
    linkCanvasObject,
    getHoveredLinkParticleCount,
    handleRenderStarfield,
    handleEngineStop,
    keepUserView,
    renderNodeHitArea,
    setHoverNode,
    onZoom,
    zoomBy,
    zoomToFit,
  };
}
