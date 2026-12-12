'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';

const MotionImage = motion.create(Image);

interface ImageCarouselProps {
  images: string[];
  label: string;
  sizes: string;
}

export function ImageCarousel({ images, label, sizes }: ImageCarouselProps) {
  const [selected, setSelected] = useState(0);
  const currentIndex = Math.min(selected, images.length - 1);
  const indicators = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState(0);
  const reduceMotion = useReducedMotion();

  if (images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div className="relative aspect-square overflow-hidden bg-surface-100">
        <Image src={images[0]} alt={label} fill sizes={sizes} className="object-cover" />
      </div>
    );
  }

  const goTo = (index: number, focusIndicator = false) => {
    if (index < 0 || index >= images.length) return;
    setDirection(index > currentIndex ? 1 : -1);
    setSelected(index);
    // 첫 장과 마지막 장에서 이동 버튼이 사라져도 키보드 초점은 현재 사진에 둔다.
    if (focusIndicator) {
      indicators.current?.querySelectorAll('button')[index]?.focus({ preventScroll: true });
    }
  };

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    goTo(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1), true);
  };

  const variants = {
    enter: (d: number) => ({ x: reduceMotion ? 0 : d > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: reduceMotion ? 0 : d > 0 ? -300 : 300, opacity: 0 }),
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={handleKey}
      className="relative aspect-square overflow-hidden bg-surface-100 group"
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <MotionImage
          key={currentIndex}
          src={images[currentIndex]}
          alt={`${label} ${currentIndex + 1}`}
          fill
          sizes={sizes}
          className="object-cover"
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={reduceMotion ? { duration: 0 } : { duration: 0.3, ease: 'easeInOut' }}
        />
      </AnimatePresence>

      {currentIndex > 0 && (
        <button
          type="button"
          aria-label="이전 이미지 보기"
          onClick={event => goTo(currentIndex - 1, event.detail === 0)}
          className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-xs transition-colors hover:bg-surface-100 active:bg-surface-200 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-900 sm:left-3"
        >
          <ChevronLeft aria-hidden size={18} className="text-surface-900" />
        </button>
      )}

      {currentIndex < images.length - 1 && (
        <button
          type="button"
          aria-label="다음 이미지 보기"
          onClick={event => goTo(currentIndex + 1, event.detail === 0)}
          className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-xs transition-colors hover:bg-surface-100 active:bg-surface-200 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-900 sm:right-3"
        >
          <ChevronRight aria-hidden size={18} className="text-surface-900" />
        </button>
      )}

      {images.length > 1 && (
        <div
          ref={indicators}
          className="pointer-events-none absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-1 rounded-full bg-surface-950/60 sm:bottom-3"
        >
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1}번 이미지 보기`}
              aria-current={i === currentIndex ? 'true' : undefined}
              onClick={() => goTo(i)}
              className="pointer-events-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full active:bg-surface-900 focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
            >
              <span
                aria-hidden
                className={`h-1.5 rounded-full transition-colors motion-reduce:transition-none ${
                  i === currentIndex ? 'w-3 bg-white' : 'w-1.5 bg-white/75'
                }`}
              />
            </button>
          ))}
        </div>
      )}

      {images.length > 1 && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-surface-950/65 px-2 py-0.5 text-xs font-medium text-white"
        >
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
}
