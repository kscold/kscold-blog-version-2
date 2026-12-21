'use client';

import { useMemo, useState } from 'react';
import { useShortLinks, type SaveShortLinkInput, type ShortLink } from '@/features/short-link';
import { EMPTY_SHORT_LINK, ShortLinkForm } from './ShortLinkForm';
import { ShortLinkTable } from './ShortLinkTable';

const toInput = (link: ShortLink): SaveShortLinkInput => ({
  code: link.code,
  label: link.label,
  destinationUrl: link.destinationUrl,
  source: link.source,
  campaign: link.campaign ?? '',
  active: link.active,
});

/** 출처별 30일 클릭 합. 어느 채널이 사람을 데려오는지 먼저 보이게 한다. */
function summarizeBySource(links: ShortLink[]) {
  const totals = new Map<string, number>();
  for (const link of links)
    totals.set(link.source, (totals.get(link.source) ?? 0) + link.clicksLast30Days);
  return [...totals.entries()].sort((left, right) => right[1] - left[1]);
}

export function ShortLinkContainer() {
  const links = useShortLinks();
  const [editing, setEditing] = useState<SaveShortLinkInput | null>(null);
  const items = useMemo(() => links.data ?? [], [links.data]);
  const sourceTotals = useMemo(() => summarizeBySource(items), [items]);

  return (
    <section className="rounded-3xl border border-surface-200 bg-white p-6 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-surface-900">짧은 주소</h2>
          <p className="mt-2 text-sm text-surface-500">
            크롤러·링크 미리보기는 세지 않습니다. 순방문은 하루 단위로 센 값의 합입니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(EMPTY_SHORT_LINK)}
          className="rounded-lg bg-surface-900 px-4 py-2 text-sm font-bold text-white"
        >
          새 주소
        </button>
      </header>

      {sourceTotals.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2">
          {sourceTotals.map(([source, clicks]) => (
            <li
              key={source}
              className="rounded-full bg-surface-100 px-3 py-1 text-xs text-surface-700"
            >
              {source} <b className="ml-1">{clicks}</b>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <div className="mt-6">
          <ShortLinkForm
            key={editing.code || 'new'}
            initial={editing}
            onDone={() => setEditing(null)}
          />
        </div>
      )}

      <div className="mt-6">
        {links.isLoading && <p className="text-sm text-surface-400">불러오는 중</p>}
        {links.isError && <p className="text-sm text-red-600">목록을 불러오지 못했습니다.</p>}
        {items.length > 0 && (
          <ShortLinkTable links={items} onEdit={link => setEditing(toInput(link))} />
        )}
      </div>
    </section>
  );
}
