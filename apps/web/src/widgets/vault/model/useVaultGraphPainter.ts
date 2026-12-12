import { useCallback, useMemo, useRef } from 'react';
import type { NodeObject } from 'react-force-graph-2d';
import type { GraphLink, GraphNode } from '@/shared/model/types/vault';
import { renderNode } from '../lib/graphForceConfig';
import type { RenderNodeOptions } from '../lib/graphForceTypes';
import { renderGraphLink } from '../lib/graphLinkRenderer';
import { GraphNoteSprites } from '../lib/graphNoteSprites';
import { readGraphViewport, type GraphViewport } from '../lib/graphViewport';

type PainterOptions = Omit<RenderNodeOptions, 'viewport' | 'sprites' | 'hoverNodeId'> & {
  hoverNode: GraphNode | null;
};

export function useVaultGraphPainter({
  activeNodeSlug,
  hoverNode,
  connectedIds,
  highlightFolderId,
  folderColorMap,
  theme,
  reducedEffects,
  simplifyPaint,
}: PainterOptions) {
  const viewport = useRef<GraphViewport | undefined>(undefined);
  const sprites = useMemo(() => new GraphNoteSprites(), []);
  const beginFrame = useCallback((ctx: CanvasRenderingContext2D, scale: number) => {
    viewport.current = readGraphViewport(ctx, scale);
  }, []);
  const nodeCanvasObject = useCallback(
    (node: NodeObject, ctx: CanvasRenderingContext2D, scale: number) => {
      renderNode(node, ctx, scale, {
        viewport: viewport.current,
        sprites,
        activeNodeSlug,
        hoverNodeId: hoverNode?.id,
        connectedIds,
        highlightFolderId,
        folderColorMap,
        theme,
        reducedEffects,
        simplifyPaint,
      });
    },
    [
      sprites,
      activeNodeSlug,
      hoverNode?.id,
      connectedIds,
      highlightFolderId,
      folderColorMap,
      theme,
      reducedEffects,
      simplifyPaint,
    ]
  );
  const linkCanvasObject = useCallback(
    (link: GraphLink, ctx: CanvasRenderingContext2D) => {
      renderGraphLink(link, ctx, {
        viewport: viewport.current,
        hoverNode,
        highlightFolderId,
        folderColorMap,
        reducedEffects,
        simplifyPaint,
      });
    },
    [hoverNode, highlightFolderId, folderColorMap, reducedEffects, simplifyPaint]
  );

  return { beginFrame, nodeCanvasObject, linkCanvasObject };
}
