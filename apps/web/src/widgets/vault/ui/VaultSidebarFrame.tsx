'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const MIN_WIDTH = 200;
const MAX_WIDTH = 560;
const DEFAULT_WIDTH = 320;
const clamp = (width: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(width)));

interface VaultSidebarFrameProps {
  isDesktop: boolean;
  isMobileOpen: boolean;
  isTouchDevice: boolean;
  children: ReactNode;
}

// 너비 상태를 이 안에 두어 드래그할 때 폴더 트리와 노트 본문을 다시 만들지 않는다.
export function VaultSidebarFrame({
  isDesktop,
  isMobileOpen,
  isTouchDevice,
  children,
}: VaultSidebarFrameProps) {
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const drag = useRef<{ offset: number; next: number; frame?: number } | null>(null);
  useEffect(
    () => () => {
      if (drag.current?.frame !== undefined) cancelAnimationFrame(drag.current.frame);
    },
    []
  );

  return (
    <aside
      aria-label="Vault 탐색"
      className={`fixed inset-y-0 left-0 z-50 flex h-full w-[min(86vw,340px)] shrink-0 flex-col overflow-hidden rounded-r-[28px] border-r motion-safe:transition-transform motion-safe:duration-300 lg:relative lg:inset-auto lg:z-10 lg:w-80 lg:translate-x-0 lg:rounded-3xl ${isMobileOpen ? 'translate-x-0' : '-translate-x-full max-lg:invisible'} ${isTouchDevice ? 'border-surface-200 bg-white shadow-xl dark:border-surface-800 dark:bg-surface-900' : 'border-surface-200/50 bg-white/95 shadow-2xl backdrop-blur-3xl dark:border-surface-800 dark:bg-surface-900/95 lg:shadow-xs'}`}
      style={isDesktop ? { width } : undefined}
    >
      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain lg:mr-2">
        {children}
      </div>
      <div
        role="separator"
        aria-label="목록 너비"
        aria-orientation="vertical"
        aria-valuenow={width}
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuetext={width + 'px'}
        tabIndex={0}
        className="absolute inset-y-0 right-0 hidden w-2 touch-none cursor-col-resize rounded-r-3xl select-none hover:bg-surface-300/50 focus-visible:bg-sky-600 active:bg-sky-600 lg:block"
        onKeyDown={event => {
          const next = {
            Home: MIN_WIDTH,
            End: MAX_WIDTH,
            ArrowLeft: width - 16,
            ArrowRight: width + 16,
          }[event.key];
          if (typeof next === 'number') {
            event.preventDefault();
            setWidth(clamp(next));
          }
        }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { offset: width - event.clientX, next: width };
        }}
        onPointerMove={event => {
          const current = drag.current;
          if (!current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          current.next = clamp(current.offset + event.clientX);
          if (current.frame !== undefined) return;
          current.frame = requestAnimationFrame(() => {
            current.frame = undefined;
            setWidth(current.next);
          });
        }}
        onLostPointerCapture={() => {
          const current = drag.current;
          if (!current) return;
          if (current.frame !== undefined) cancelAnimationFrame(current.frame);
          setWidth(current.next);
          drag.current = null;
        }}
      />
    </aside>
  );
}
