import Link from 'next/link';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import {
  AI_AGENT_BLOOM_AGENDA,
  AI_AGENT_BLOOM_AUDIENCE,
  AI_AGENT_BLOOM_OUTCOMES,
  AI_AGENT_BLOOM_TIMELINE,
} from '@/widgets/admin-night/lib/adminNight';
import { AdminNightBloomSection } from './AdminNightBloomSection';
import { BloomPurchaseCta } from './BloomPurchaseCta';

export function AdminNightBloomDetailPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 break-keep wrap-anywhere **:focus-visible:outline-2 **:focus-visible:outline-offset-2 **:focus-visible:outline-sky-700 sm:px-6 sm:py-8 lg:px-8">
      <header className="grid items-center gap-5 rounded-3xl border border-surface-200 bg-white p-5 shadow-xs sm:rounded-4xl sm:p-8 xl:grid-cols-[1.1fr_1fr] xl:gap-10">
        <div>
          <Link
            href="/admin-night"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-sky-800 hover:underline"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Admin Night
          </Link>
          <h1 className="text-3xl font-bold text-surface-950 sm:text-4xl">AI Agent Bloom</h1>
          <p className="mt-3 leading-7 text-surface-700">
            LLM 호출부터 LangGraph로 검색과 도구를 연결하는 과정까지, 직접 코드를 실행해 보는 2시간
            오프라인 실습입니다.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href="#ai-agent-bloom-agenda"
              className="inline-flex min-h-11 items-center rounded-full border border-surface-200 px-4 text-sm font-semibold text-surface-900 hover:bg-surface-50"
            >
              실습 내용
            </a>
            <a
              href="#ai-agent-bloom-vote"
              className="inline-flex min-h-11 items-center rounded-full border border-surface-200 px-4 text-sm font-semibold text-surface-900 hover:bg-surface-50"
            >
              관심 투표
            </a>
          </div>
        </div>
        <BloomPurchaseCta />
      </header>
      <section
        id="ai-agent-bloom-agenda"
        className="scroll-mt-20 rounded-3xl border border-surface-200 bg-white p-5 sm:p-8"
      >
        <h2 className="text-xl font-bold text-surface-900">실습 순서</h2>
        <ol className="mt-4 divide-y divide-surface-100">
          {AI_AGENT_BLOOM_TIMELINE.map(item => (
            <li key={item.time} className="grid gap-1 py-3 sm:grid-cols-[7rem_1fr]">
              <span className="text-sm font-semibold tabular-nums text-sky-800">{item.time}</span>
              <div>
                <h3 className="font-semibold text-surface-900">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-surface-600">{item.goal}</p>
              </div>
            </li>
          ))}
        </ol>
        <Disclosure title="추천 대상" items={AI_AGENT_BLOOM_AUDIENCE} />
        <Disclosure title="실습 목표" items={AI_AGENT_BLOOM_OUTCOMES} />
        <details className="group border-t border-surface-200">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-surface-900">
            주제별 세부 내용
            <ChevronDown size={18} aria-hidden="true" className="group-open:rotate-180" />
          </summary>
          <ol className="space-y-5 py-3">
            {AI_AGENT_BLOOM_AGENDA.map(item => (
              <li key={item.id}>
                <h3 className="font-semibold text-surface-900">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-surface-700">{item.description}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-surface-600">
                  {item.bullets.map(bullet => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </details>
      </section>
      <div id="ai-agent-bloom-vote" className="scroll-mt-20">
        <AdminNightBloomSection />
      </div>
    </div>
  );
}

function Disclosure({ title, items }: { title: string; items: string[] }) {
  return (
    <details className="group border-t border-surface-200">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-surface-900">
        {title}
        <ChevronDown size={18} aria-hidden="true" className="group-open:rotate-180" />
      </summary>
      <ul className="list-disc space-y-2 pb-4 pl-5 text-sm leading-6 text-surface-700">
        {items.map(item => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </details>
  );
}
