import { renderDetailedNode } from './graphNodeVariants';
import type { GraphViewport } from './graphViewport';

// 같은 색과 크기의 일반 노트는 빛과 그림자까지 한 번 그려 재사용한다.
// 각 그래프당 48장, 한 장 최대 128 x 128 픽셀(총 RGBA 약 3MiB).
export class GraphNoteSprites {
  private readonly cache = new Map<string, HTMLCanvasElement>();

  draw(
    ctx: CanvasRenderingContext2D,
    view: GraphViewport,
    x: number,
    y: number,
    radius: number,
    color: string,
    dark: boolean
  ) {
    const pixelRadius = Math.round(radius * view.pixelsPerUnit * 2) / 2;
    const half = Math.ceil(pixelRadius * 1.3) + 12;
    if (pixelRadius < 2 || half > 64) return false;

    const density = view.pixelsPerUnit / view.scale;
    const key = `${color}:${dark}:${pixelRadius}:${density.toFixed(2)}`;
    let image = this.cache.get(key);
    if (!image) {
      image = document.createElement('canvas');
      image.width = image.height = half * 2;
      const tile = image.getContext('2d');
      if (!tile) return false;
      tile.translate(half, half);
      tile.scale(density, density);
      renderDetailedNode({ x: 0, y: 0 }, tile, 1, false, false, dark, color, pixelRadius / density);
      if (this.cache.size >= 48) {
        const oldest = this.cache.keys().next();
        if (!oldest.done) this.cache.delete(oldest.value);
      }
      this.cache.set(key, image);
    }
    const offset = (half * radius) / pixelRadius;
    ctx.drawImage(image, x - offset, y - offset, offset * 2, offset * 2);
    return true;
  }
}
