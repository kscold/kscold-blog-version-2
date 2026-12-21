'use client';

import { useMemo, useState } from 'react';
import { useShortLinks, type SaveShortLinkInput, type ShortLink } from '@/features/short-link';
import { EMPTY_SHORT_LINK, ShortLinkForm } from './ShortLinkForm';
import { ShortLinkAnalyticsPanel } from './ShortLinkAnalyticsPanel';
import { ShortLinkTable } from './ShortLinkTable';

const toInput = (link: ShortLink): SaveShortLinkInput => ({
  code: link.code,
  label: link.label,
  destinationUrl: link.destinationUrl,
  source: link.source,
  campaign: link.campaign ?? '',
  active: link.active,
});

/** 위에는 클릭 분석, 아래에는 주소 목록과 만들기·고치기를 둔다. */
export function ShortLinkContainer() {
  const links = useShortLinks();
  const [editing, setEditing] = useState<SaveShortLinkInput | null>(null);
  const [days, setDays] = useState(30);
  const [selectedCode, setSelectedCode] = useState('');
  const items = useMemo(() => links.data ?? [], [links.data]);

  const analyzeLink = (code: string) => {
    setSelectedCode(code);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <ShortLinkAnalyticsPanel
        links={items}
        days={days}
        code={selectedCode}
        onChangeDays={setDays}
        onChangeCode={setSelectedCode}
      />

      <section className="rounded-3xl border border-surface-200 bg-white p-6 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-surface-900">주소 관리</h2>
            <p className="mt-2 text-sm text-surface-500">
              크롤러·링크 미리보기는 세지 않습니다. 주소를 누르면 복사, 분석을 누르면 위에서 그
              주소만 봅니다.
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
            <ShortLinkTable
              links={items}
              onEdit={link => setEditing(toInput(link))}
              onSelect={analyzeLink}
            />
          )}
        </div>
      </section>
    </div>
  );
}
