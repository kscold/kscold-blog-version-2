import { expect, test } from '@playwright/test';
import type { GraphNode, VaultFolder } from '../src/shared/model/types/vault';
import { createVaultGraphSelector } from '../src/entities/vault/lib/vault-utils/graphBuilders';
import {
  outsideLinkBounds,
  outsideNodeBounds,
  readGraphViewport,
} from '../src/widgets/vault/lib/graphViewport';
import { renderGraphLink } from '../src/widgets/vault/lib/graphLinkRenderer';
import { mockApi, mockShellApis, success } from './support/api';

function folder(id: string, children: VaultFolder[] = [], parent?: string): VaultFolder {
  return {
    id,
    name: id,
    slug: id,
    children,
    parent,
    depth: parent ? 1 : 0,
    order: 0,
    noteCount: 0,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };
}

function note(id: string, folderId: string): GraphNode {
  return { id, folderId, slug: id, name: id, size: 2 };
}

test.describe('Vault 그래프', () => {
  test('폴더를 오가도 원본 노트 순서와 미리보기 개수, 표시할 연결이 유지된다', () => {
    const folders = [
      folder('root', [
        folder('child', [folder('nested', [], 'child')], 'root'),
        folder('empty', [], 'root'),
      ]),
    ];
    const nested = Array.from({ length: 35 }, (_, i) =>
      note('note-' + i, i % 2 === 0 ? 'nested' : 'child')
    );
    const direct = Array.from({ length: 52 }, (_, i) => note('direct-' + i, 'root'));
    const nodes = [...nested, ...direct, note('orphan', 'missing')];
    const select = createVaultGraphSelector(
      {
        nodes,
        links: [
          { source: direct[1], target: nested[29] },
          { source: 'note-0', target: 'direct-50' },
          { source: 'direct-49', target: 'note-30' },
        ],
      },
      folders
    );
    expect(select(null).nodes.map(n => n.id)).toEqual(['root', 'child']);
    const root = select('root');
    expect(root.nodes.map(n => n.id)).toEqual([
      'root',
      'child',
      ...nested.slice(0, 30).map(n => n.id),
      ...direct.slice(0, 50).map(n => n.id),
    ]);
    expect(root.links).toHaveLength(82);
    expect(root.links.at(-1)).toEqual({ source: 'direct-1', target: 'note-29' });
    expect(select('child').nodes).toHaveLength(37);
    for (const id of ['missing', 'empty']) expect(select(id)).toEqual({ nodes: [], links: [] });
    root.nodes[2].x = 999;
    expect(select('root').nodes[2].x).toBeUndefined();
    expect(nested[0].x).toBeUndefined();
  });

  test('고해상도 화면 가장자리의 이름과 양 끝이 화면 밖인 곡선도 그린다', () => {
    const ctx = {
      canvas: { width: 1000, height: 600 },
      getTransform: () => ({ a: 4, b: 0, c: 0, d: 4, e: 400, f: 200 }),
    } as unknown as CanvasRenderingContext2D;
    const view = readGraphViewport(ctx, 2)!;
    expect(view).toEqual({
      left: -100,
      top: -50,
      right: 150,
      bottom: 100,
      pixelsPerUnit: 4,
      scale: 2,
    });
    expect(outsideLinkBounds(view, -1000, 0, 1000, 0, 0, 350)).toBe(false);
    expect(outsideLinkBounds(view, -150, -60, -150, 60, 0, 0)).toBe(false);
    expect(outsideLinkBounds(view, -700, -300, -510, -310, -610, -278)).toBe(true);
    expect(outsideNodeBounds(view, -138, 10, 6, true)).toBe(false);
    expect(outsideNodeBounds(view, -900, 10, 6, false)).toBe(true);
  });

  test('이동 중에도 곡선을 유지하고 멈추면 원래 연결선의 색을 복원한다', () => {
    const link = {
      source: { ...note('a', 'one'), x: 0, y: 0 },
      target: { ...note('b', 'two'), x: 12, y: 20 },
    };
    const curves: number[][] = [];
    const ctx = {
      save() {},
      restore() {},
      beginPath() {},
      moveTo() {},
      stroke() {},
      quadraticCurveTo: (...coords: number[]) => curves.push(coords),
      createLinearGradient: () => ({ addColorStop() {} }),
    } as unknown as CanvasRenderingContext2D;
    const options = { hoverNode: null, folderColorMap: { one: '#112233', two: '#556677' } };
    renderGraphLink(link, ctx, options);
    const original = ctx.strokeStyle;
    expect(original).toBeDefined();
    renderGraphLink(link, ctx, { ...options, simplifyPaint: true });
    expect(typeof ctx.strokeStyle).toBe('string');
    renderGraphLink(link, ctx, options);
    expect(ctx.strokeStyle).toBe(original);
    expect(curves).toHaveLength(3);
    expect(curves[1]).toEqual(curves[0]);
    expect(curves[2]).toEqual(curves[0]);
  });

  test('그래프가 실제로 그려지고 확대와 축소 후에도 노트 수가 유지된다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockShellApis(page);
    const nodes = Array.from({ length: 12 }, (_, i) => note('test-' + i, 'root'));
    await mockApi(page, 'GET', '**/api/vault/folders*', success([folder('root')]));
    await mockApi(page, 'GET', '**/api/vault/notes/graph*', success({ nodes, links: [] }));
    await page.goto('/vault?folder=root');
    const graph = page.locator('[data-vault-graph]').first();
    const canvas = graph.locator('canvas').first();
    await expect(canvas).toBeVisible();
    await expect
      .poll(() =>
        canvas.evaluate((el: HTMLCanvasElement) => {
          const pixels = el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data;
          let opaque = 0;
          for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 180) opaque++;
          return opaque;
        })
      )
      .toBeGreaterThan(100);
    const stats = graph.getByText(/폴더 1 · 노트 12 · 연결 12/);
    await expect(stats).toBeVisible();
    const zoom = async () => Number((await stats.innerText()).match(/(\d+)%/)?.[1]);
    const initial = await zoom();
    await graph.getByRole('button', { name: '확대', exact: true }).click();
    await expect.poll(zoom).toBeGreaterThan(initial);
    const enlarged = await zoom();
    await graph.getByRole('button', { name: '축소', exact: true }).click();
    await expect.poll(zoom).toBeLessThan(enlarged);
    await graph.getByRole('button', { name: '전체 보기', exact: true }).click();
    await expect(stats).toBeVisible();
    const handle = page.getByRole('separator', { name: '목록 너비' });
    await handle.press('ArrowRight');
    await expect(handle).toHaveAttribute('aria-valuenow', '336');
    const bounds = (await handle.boundingBox())!;
    await page.mouse.move(bounds.x + 4, bounds.y + 80);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 44, bounds.y + 80, { steps: 4 });
    await page.mouse.up();
    await expect(handle).toHaveAttribute('aria-valuenow', '376');
    await handle.press('Home');
    await expect(handle).toHaveAttribute('aria-valuenow', '200');
    await expect(stats).toBeVisible();
  });

  test('모바일에서 조회 실패 후 폴더를 유지하고, 목록을 열고 닫을 수 있다', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await mockShellApis(page);
    await mockApi(page, 'GET', '**/api/vault/folders*', success([folder('root')]));
    let fail = true;
    await page.route('**/api/vault/notes/graph*', route =>
      fail
        ? route.fulfill({ status: 503, json: { message: '실패' } })
        : route.fulfill({ json: success({ nodes: [note('sample', 'root')], links: [] }) })
    );
    await page.goto('/vault?folder=root');
    const retry = page.getByRole('button', { name: '다시 불러오기' });
    await expect(retry).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('표시할 노트가 없습니다.')).toHaveCount(0);
    fail = false;
    await retry.click();
    await expect(page.locator('[data-vault-graph] canvas').first()).toBeVisible();
    await expect(page.getByText('root', { exact: true }).filter({ visible: true })).toBeVisible();
    await expect(page.getByText('폴더 1 · 노트 1 · 연결 1', { exact: true })).toBeVisible();
    const sidebar = page.getByRole('complementary', { name: 'Vault 탐색' });
    await expect(sidebar).not.toBeVisible();
    await page.getByRole('button', { name: 'Vault 목록 열기' }).click();
    await expect(sidebar).toBeVisible();
    await sidebar.getByRole('button', { name: '폴더 닫기' }).click();
    await expect(sidebar).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'AI Agent에게 Vault 질문하기' })).toBeVisible();
  });
});
