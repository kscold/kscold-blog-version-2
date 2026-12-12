import { useCallback, useEffect, useRef, useState } from 'react';

// 버튼 확대도 매 프레임 zoom/end를 발생시켜, 마지막 변환 후 한 번만 배율을 표시한다.
export function useGraphZoom(dense: boolean) {
  const [zoomPct, setZoomPct] = useState(100);
  const [moving, setMoving] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const onZoom = useCallback(
    ({ k }: { k: number }) => {
      if (timer.current === undefined) setMoving(dense);
      else window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        timer.current = undefined;
        setMoving(false);
        setZoomPct(Math.round(k * 100));
      }, 120);
    },
    [dense]
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { zoomPct, onZoom, simplifyPaint: dense && moving };
}
