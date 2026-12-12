import { MessagesSquare } from 'lucide-react';

export function GuestbookHero({ totalEntries }: { totalEntries?: number }) {
  return (
    <header className="rounded-3xl border border-surface-200 bg-white p-5 shadow-xs sm:rounded-4xl sm:p-7 xl:sticky xl:top-24 xl:p-8">
      <div className="flex items-center justify-between gap-3 text-sm text-surface-600">
        <span className="inline-flex items-center gap-2 font-semibold">
          <MessagesSquare aria-hidden="true" size={18} />
          Guestbook
        </span>
        {totalEntries !== undefined && (
          <p className="tabular-nums">전체 {totalEntries.toLocaleString('ko-KR')}개</p>
        )}
      </div>
      <h1 className="mt-3 text-2xl font-bold text-surface-900 sm:text-3xl xl:mt-6 xl:text-4xl xl:leading-tight">
        <span data-testid="guestbook-title">
          방명록을 <span className="xl:block">남겨주세요!</span>
        </span>
      </h1>
      <p className="mt-2 break-keep text-sm leading-6 text-surface-600 sm:text-base sm:leading-7 xl:mt-4">
        짧은 인사도, 읽은 글에 대한 생각도 좋아요.
      </p>
    </header>
  );
}
