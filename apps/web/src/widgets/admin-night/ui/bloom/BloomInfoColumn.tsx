'use client';

import type { AdminNightProgramVoteSummary } from '@/entities/admin-night';
import {
  AI_AGENT_BLOOM_PHASES,
  AI_AGENT_BLOOM_TOPIC_OPTIONS,
} from '@/widgets/admin-night/lib/adminNight';
import { optionLabel, topEntries } from './adminNightBloomForm';

interface BloomInfoColumnProps {
  summary: AdminNightProgramVoteSummary | undefined;
  readyCount: number;
}

export function BloomInfoColumn({ summary, readyCount }: BloomInfoColumnProps) {
  const topics = topEntries(summary?.interestedTopicCounts, 5);
  return (
    <div className="space-y-5 p-5 sm:p-8">
      <div>
        <h2 className="text-xl font-bold">관심 투표</h2>
        <p className="mt-2 text-sm leading-6 text-surface-200">
          가능한 일정과 듣고 싶은 주제를 알려 주세요. 투표만으로 참가가 확정되지는 않아요.
        </p>
      </div>
      {summary && (
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          <div>
            <dt className="text-sm text-surface-200">전체</dt>
            <dd className="mt-1 text-xl font-bold">{summary.totalVotes}명</dd>
          </div>
          <div>
            <dt className="text-sm text-surface-200">일정이 맞으면 참여</dt>
            <dd className="mt-1 text-xl font-bold">{readyCount}명</dd>
          </div>
        </dl>
      )}
      {topics.length > 0 && (
        <ul className="space-y-2 border-t border-white/20 pt-4 text-sm">
          {topics.map(([topic, count]) => (
            <li className="flex justify-between gap-2" key={topic}>
              <span>{optionLabel(AI_AGENT_BLOOM_TOPIC_OPTIONS, topic)}</span>
              <span>{count}명</span>
            </li>
          ))}
        </ul>
      )}
      <details className="group border-t border-white/20">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
          일정 확정 절차
        </summary>
        <ol className="space-y-3 text-sm leading-6">
          {AI_AGENT_BLOOM_PHASES.map(phase => (
            <li key={phase.id}>
              <p className="font-semibold">{phase.title}</p>
              <p className="text-surface-200">{phase.description}</p>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
