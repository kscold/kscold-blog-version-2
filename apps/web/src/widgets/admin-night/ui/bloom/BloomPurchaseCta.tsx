'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { aiAgentBloomPaymentApi, type AiAgentBloomPaymentConfig } from '@/features/payment';
import { SERVICE_PERIOD, SERVICE_PERIOD_NOTICE } from '@/shared/model/aiAgentBloomContent';

/** 상품 상세의 카카오페이 구매 영역. */
export function BloomPurchaseCta() {
  const [config, setConfig] = useState<AiAgentBloomPaymentConfig | null>(null);

  useEffect(() => {
    let mounted = true;
    aiAgentBloomPaymentApi
      .getConfig()
      .then(next => {
        if (mounted) setConfig(next);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const amount = (config?.totalAmount ?? 30_000).toLocaleString('ko-KR');

  return (
    <section
      id="ai-agent-bloom-purchase"
      className="scroll-mt-20 border-t border-surface-200 pt-5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8"
    >
      <h2 className="text-sm font-semibold text-surface-700">AI Agent Bloom 참가권</h2>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-surface-950">{amount}원</p>
      <p className="mt-2 text-sm leading-6 text-surface-700">
        서비스 제공 기간: {config?.servicePeriod ?? SERVICE_PERIOD}
      </p>
      <p className="mt-1 text-xs leading-5 text-surface-600">
        {SERVICE_PERIOD_NOTICE} 결제 즉시 참가권이 확정되며, 1일 이내에 이메일로 상세 안내를
        보내드립니다.
      </p>
      {config?.configured && (
        <Link
          href="/kakaopay/payment-path"
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-surface-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-surface-800"
        >
          카카오페이로 결제하기
        </Link>
      )}
    </section>
  );
}
