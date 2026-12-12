export interface GraphViewport {
  left: number;
  top: number;
  right: number;
  bottom: number;
  pixelsPerUnit: number;
  scale: number;
}

// 매 프레임 한 번만 캔버스의 실제 픽셀 범위를 그래프 좌표로 변환한다.
export function readGraphViewport(
  ctx: CanvasRenderingContext2D,
  scale: number
): GraphViewport | undefined {
  const { a, b, c, d, e, f } = ctx.getTransform();
  if (b !== 0 || c !== 0 || a <= 0 || a !== d || scale <= 0) return;
  return {
    left: -e / a,
    top: -f / d,
    right: (ctx.canvas.width - e) / a,
    bottom: (ctx.canvas.height - f) / d,
    pixelsPerUnit: a,
    scale,
  };
}

export function outsideNodeBounds(
  view: GraphViewport,
  x: number,
  y: number,
  radius: number,
  focused: boolean
) {
  const padding = radius * 1.7 + 42 / Math.min(view.scale, view.pixelsPerUnit);
  // 가로는 최대 표시 글자 수(일반 14, 폴더 20, 강조 30)와 양쪽 여백을 더한다.
  const halfWidth = padding + (focused ? 30 : 20) * 14;
  return (
    x < view.left - halfWidth ||
    x > view.right + halfWidth ||
    y < view.top - padding - 14 ||
    y > view.bottom + padding
  );
}

export function outsideLinkBounds(
  view: GraphViewport,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number
) {
  // 양 끝이 보이지 않아도 제어점 쪽으로 휜 선이나 강조 그림자가 화면에 들어올 수 있다.
  const padding = 6 + 60 / view.pixelsPerUnit;
  return (
    Math.max(x1, x2, cx) < view.left - padding ||
    Math.min(x1, x2, cx) > view.right + padding ||
    Math.max(y1, y2, cy) < view.top - padding ||
    Math.min(y1, y2, cy) > view.bottom + padding
  );
}
