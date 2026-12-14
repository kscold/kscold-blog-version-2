/**
 * Mermaid가 측정한 노드 박스가 실제 렌더된 텍스트보다 작아 잘리는 경우,
 * SVG를 화면 밖에 잠시 마운트해 각 노드 라벨의 실제 크기를 재고 박스를 키움.
 * (사용 중인 웹폰트는 Mermaid 측정 폰트와 미세하게 달라 잘림이 생긴다)
 */
export function fitNodesToText(rawSvg: string): string {
  if (typeof document === 'undefined') return rawSvg;

  const tmp = document.createElement('div');
  tmp.className = 'mermaid-diagram';
  tmp.style.cssText = 'position:absolute; left:-99999px; top:0; visibility:hidden; width:auto;';
  tmp.innerHTML = rawSvg;
  document.body.appendChild(tmp);

  try {
    const svg = tmp.querySelector('svg');
    if (!svg) return rawSvg;

    // 텍스트 주위에 항상 확보할 최소 여백(상하/좌우 합산 px)
    const VPAD = 18;
    const HPAD = 24;

    svg.querySelectorAll<SVGGElement>('g.node').forEach(node => {
      const fo = node.querySelector('foreignObject');
      const label = fo?.firstElementChild as HTMLElement | null;
      if (!fo || !label) return;

      // 원통(path)·다이아몬드(polygon)·원(circle/ellipse) 등 곡선 모양이 있는 노드는
      // 통째로 건드리지 않는다. 이런 노드는 라벨 배경용 작은 <rect>를 내부에 갖고 있어
      // 그걸 잘못 키우면 작은 네모가 텍스트 위에 나타난다. 폰트 로드 후 Mermaid 측정이
      // 정확해지면 곡선 노드는 자체적으로 알맞게 그려짐.
      if (node.querySelector('path, polygon, ellipse, circle')) return;

      // 순수 사각형(rect) 노드만 텍스트에 맞춰 정확히 조정함.
      const rect = node.querySelector<SVGRectElement>('rect');
      if (!rect) return;

      // 실제 콘텐츠 크기 (transform/scale 영향 없는 레이아웃 픽셀)
      const needH = label.scrollHeight;
      const needW = label.scrollWidth;
      const foH = fo.height.baseVal.value;
      const foW = fo.width.baseVal.value;

      // 넘칠 때뿐 아니라, 빠듯할 때도 최소 여백을 확보하도록 목표 크기를 계산
      const dh = needH + VPAD > foH ? needH + VPAD - foH : 0;
      const dw = needW + HPAD > foW ? needW + HPAD - foW : 0;
      if (dh === 0 && dw === 0) return;

      // 여백은 상자(rect)에만 더한다. 라벨 칸(foreignObject)까지 여백만큼 키우면
      // 글자가 늘어난 칸의 왼쪽 위에 붙어 상자 안에서 위·왼쪽으로 쏠려 보인다.
      if (dh > 0) {
        rect.setAttribute('height', String(rect.height.baseVal.value + dh));
        rect.setAttribute('y', String(rect.y.baseVal.value - dh / 2));
      }
      if (dw > 0) {
        rect.setAttribute('width', String(rect.width.baseVal.value + dw));
        rect.setAttribute('x', String(rect.x.baseVal.value - dw / 2));
      }
      // 라벨 칸은 글자가 실제로 넘칠 때만 글자 크기만큼 키우고 가운데를 유지한다
      if (needH > foH) {
        fo.setAttribute('height', String(needH));
        fo.setAttribute('y', String(fo.y.baseVal.value - (needH - foH) / 2));
      }
      if (needW > foW) {
        fo.setAttribute('width', String(needW));
        fo.setAttribute('x', String(fo.x.baseVal.value - (needW - foW) / 2));
      }
    });

    // 노드를 키운 만큼 SVG viewBox를 전체 콘텐츠에 맞춰 다시 잡음.
    // (안 하면 커진 노드가 기존 viewBox 밖으로 나가 잘려 보임.
    //  width:100% · height:auto CSS가 새 viewBox 비율대로 스케일을 맞춘다)
    try {
      const bbox = svg.getBBox();
      const m = 8;
      svg.setAttribute(
        'viewBox',
        `${bbox.x - m} ${bbox.y - m} ${bbox.width + m * 2} ${bbox.height + m * 2}`
      );
    } catch {
      /* getBBox 실패 시 원본 viewBox 유지 */
    }

    return tmp.innerHTML;
  } catch {
    return rawSvg;
  } finally {
    document.body.removeChild(tmp);
  }
}

/**
 * mermaid 모듈을 동적 로드하고 블로그 테마에 맞춰 초기화한 뒤 인스턴스를 돌려줌.
 */
export async function loadMermaid(theme: 'light' | 'dark') {
  const mermaid = (await import('mermaid')).default;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: theme === 'dark' ? 'dark' : 'default',
    // Mermaid 12의 기본 ELK/neo 전환 뒤에도 기존 글의 배치와 모양을 유지한다.
    layout: 'dagre',
    look: 'classic',
    fontFamily: getComputedStyle(document.body).fontFamily,
    flowchart: {
      htmlLabels: true,
      useMaxWidth: true,
      padding: 12,
      wrappingWidth: 260,
    },
  });
  return mermaid;
}

/**
 * 폰트가 로드된 뒤 렌더해야 Mermaid가 노드 크기를 정확히 측정함.
 * (폴백 폰트로 측정하면 텍스트가 박스를 넘어 잘릴 수 있음)
 */
export async function ensureMermaidFonts() {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      const family = getComputedStyle(document.body).fontFamily;
      await Promise.all(
        [400, 700].map(weight => document.fonts.load(`${weight} 16px ${family}`, '가독'))
      );
      await document.fonts.ready;
    } catch {
      /* 폰트 로드 실패 시 그대로 진행 */
    }
  }
}

/**
 * Mermaid가 렌더한 SVG를 후처리함.
 * - 실제 텍스트 크기에 맞춰 노드 박스를 동적으로 키움 (잘림 방지)
 * - 도표 종류별 고정 크기를 viewBox의 비율로 통일하고 화면 폭은 CSS로 제한함
 */
export function processMermaidSvg(rawSvg: string): string {
  const fitted = fitNodesToText(rawSvg);
  const template = document.createElement('template');
  template.innerHTML = fitted;
  const svg = template.content.querySelector('svg');
  if (!svg) return fitted;

  // xychart의 고정 높이와 flowchart의 백분율 폭을 같은 viewBox 비율로 맞춘다.
  const { width, height } = svg.viewBox.baseVal;
  if (width > 0 && height > 0) {
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.style.removeProperty('width');
    svg.style.removeProperty('height');
    svg.style.removeProperty('max-width');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  }
  return template.innerHTML;
}
