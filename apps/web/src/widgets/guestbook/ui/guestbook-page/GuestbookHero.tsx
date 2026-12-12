export function GuestbookHero({ totalEntries }: { totalEntries?: number }) {
  return (
    <header className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="min-w-0 wrap-break-word text-2xl font-bold text-surface-950 sm:text-3xl">
          <span data-testid="guestbook-title">방명록을 남겨주세요</span>
        </h1>
        {totalEntries !== undefined && (
          <p className="text-sm tabular-nums text-surface-600">
            전체 {totalEntries.toLocaleString('ko-KR')}개
          </p>
        )}
      </div>
      <p className="break-keep text-sm leading-6 text-surface-700 sm:text-base">
        읽은 글에 대한 생각이나 블로그를 쓰면서 불편했던 점도 좋습니다.
      </p>
    </header>
  );
}
