'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { usePerformanceMode } from '@/shared/model/usePerformanceMode';

export function AdminNightPromoSection() {
  const { allowRichEffects } = usePerformanceMode();

  return (
    <section className="border-t border-surface-200 bg-surface-50/80 px-4 py-14 sm:py-20 sm:px-6 lg:px-8">
      <motion.div
        className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-5 rounded-4xl border border-surface-200 bg-white p-6 shadow-xs sm:p-8"
        initial={allowRichEffects ? { opacity: 0, y: 16 } : false}
        whileInView={allowRichEffects ? { opacity: 1, y: 0 } : undefined}
        viewport={allowRichEffects ? { once: true } : undefined}
        transition={allowRichEffects ? { duration: 0.6 } : undefined}
      >
        <div className="max-w-xl">
          <p className="flex items-center gap-3 text-sm font-semibold text-surface-600">
            <span className="font-mono">02</span>
            <span className="h-px w-8 bg-surface-300" aria-hidden="true" />
            Admin Night
          </p>
          <h2 className="mt-4 text-balance break-keep text-2xl font-bold text-surface-900 sm:text-3xl">
            퇴근 후, 각자 할 일을 끝내는 밤
          </h2>
          <p className="mt-2 break-keep text-sm leading-6 text-surface-600 sm:text-base">
            저녁 7시, 온라인이나 오프라인으로 모여 각자 미뤄 둔 일을 해요.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin-night"
            className="inline-flex min-h-11 items-center rounded-full bg-surface-900 px-5 text-sm font-semibold text-white hover:bg-surface-800"
          >
            Admin Night 보러 가기
          </Link>
          <Link
            href="/admin-night#admin-night-request"
            className="inline-flex min-h-11 items-center rounded-full border border-surface-200 px-4 text-sm font-semibold text-surface-800 hover:bg-surface-50"
          >
            참여 신청
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
