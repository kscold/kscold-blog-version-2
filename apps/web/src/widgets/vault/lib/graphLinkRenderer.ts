import type { GraphLink, GraphNode } from '@/shared/model/types/vault';

import { outsideLinkBounds, type GraphViewport } from './graphViewport';

interface RenderGraphLinkOptions {
  viewport?: GraphViewport;
  hoverNode: GraphNode | null;
  /** 사이드바에서 호버 중인 폴더 id — 무관한 링크는 dim */
  highlightFolderId?: string | null;
  folderColorMap: Record<string, string>;
  reducedEffects?: boolean;
  simplifyPaint?: boolean;
}

// 좌표 또는 색이 바뀔 때만 다시 만든다. 확대와 이동은 캔버스 변환만 바뀐다.
const lineGradients = new WeakMap<
  GraphLink,
  {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    start: string;
    end: string;
    paint: CanvasGradient;
  }
>();

export function renderGraphLink(
  link: GraphLink,
  ctx: CanvasRenderingContext2D,
  {
    viewport,
    hoverNode,
    highlightFolderId,
    folderColorMap,
    reducedEffects = false,
    simplifyPaint,
  }: RenderGraphLinkOptions
) {
  const src = link.source;
  const tgt = link.target;

  if (typeof src !== 'object' || typeof tgt !== 'object') return;
  if (src.x == null || src.y == null || tgt.x == null || tgt.y == null) return;
  if (!isFinite(src.x) || !isFinite(src.y) || !isFinite(tgt.x) || !isFinite(tgt.y)) return;

  const controlX = (src.x + tgt.x) / 2 - (tgt.y - src.y) * 0.18;
  const controlY = (src.y + tgt.y) / 2 + (tgt.x - src.x) * 0.18;
  if (viewport && outsideLinkBounds(viewport, src.x, src.y, tgt.x, tgt.y, controlX, controlY))
    return;

  const srcNode = src as GraphNode;
  const tgtNode = tgt as GraphNode;
  const isHovered = Boolean(
    hoverNode && (srcNode.id === hoverNode.id || tgtNode.id === hoverNode.id)
  );
  // 호버 포커스 모드: 호버 노드와 무관한 링크는 배경으로 가라앉힘
  // 폴더 하이라이트 모드: 해당 폴더와 무관한 링크도 동일하게 처리
  const touchesHighlightFolder = Boolean(
    highlightFolderId &&
    (srcNode.folderId === highlightFolderId ||
      tgtNode.folderId === highlightFolderId ||
      String(srcNode.id) === highlightFolderId ||
      String(tgtNode.id) === highlightFolderId)
  );
  const isDimmed =
    Boolean(hoverNode && !isHovered) || Boolean(highlightFolderId && !touchesHighlightFolder);
  const srcColor = folderColorMap[srcNode.folderId ?? ''] || '#6E93C4';
  const tgtColor = folderColorMap[tgtNode.folderId ?? ''] || srcColor;

  if (reducedEffects) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.lineTo(tgt.x, tgt.y);
    ctx.strokeStyle = isHovered ? `${srcColor}aa` : isDimmed ? `${srcColor}11` : `${srcColor}44`;
    ctx.lineWidth = isHovered ? 1.6 : 0.9;
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.save();

  if (isHovered) {
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.quadraticCurveTo(controlX, controlY, tgt.x, tgt.y);
    ctx.strokeStyle = `${srcColor}40`;
    ctx.lineWidth = 10;
    ctx.shadowColor = srcColor;
    ctx.shadowBlur = 20;
    ctx.stroke();

    const gradient = ctx.createLinearGradient(src.x, src.y, tgt.x, tgt.y);
    gradient.addColorStop(0, `${srcColor}ee`);
    gradient.addColorStop(1, `${tgtColor}ee`);
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.quadraticCurveTo(controlX, controlY, tgt.x, tgt.y);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;
    ctx.shadowColor = srcColor;
    ctx.shadowBlur = 8;
    ctx.stroke();
  } else if (isDimmed || simplifyPaint) {
    // 이동 중에도 곡선의 모양과 강조 상태는 그대로 둔다.
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.quadraticCurveTo(controlX, controlY, tgt.x, tgt.y);
    ctx.strokeStyle = isDimmed ? `${srcColor}14` : `${srcColor}40`;
    ctx.lineWidth = isDimmed ? 0.8 : 1;
    ctx.stroke();
  } else {
    let line = lineGradients.get(link);
    if (
      !line ||
      line.x1 !== src.x ||
      line.y1 !== src.y ||
      line.x2 !== tgt.x ||
      line.y2 !== tgt.y ||
      line.start !== srcColor ||
      line.end !== tgtColor
    ) {
      const paint = ctx.createLinearGradient(src.x, src.y, tgt.x, tgt.y);
      paint.addColorStop(0, `${srcColor}55`);
      paint.addColorStop(0.5, `${srcColor}33`);
      paint.addColorStop(1, `${tgtColor}55`);
      line = { x1: src.x, y1: src.y, x2: tgt.x, y2: tgt.y, start: srcColor, end: tgtColor, paint };
      lineGradients.set(link, line);
    }
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.quadraticCurveTo(controlX, controlY, tgt.x, tgt.y);
    ctx.strokeStyle = line.paint;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
}

export function resolveLinkParticleColor(
  link: GraphLink,
  nodes: GraphNode[],
  folderColorMap: Record<string, string>
) {
  const sourceNode = typeof link.source === 'object' ? link.source : null;
  const sourceId = typeof link.source === 'string' ? link.source : link.source?.id;
  const folderId = sourceNode?.folderId || nodes.find(node => node.id === sourceId)?.folderId;

  return folderColorMap[folderId ?? ''] || '#6E93C4';
}
