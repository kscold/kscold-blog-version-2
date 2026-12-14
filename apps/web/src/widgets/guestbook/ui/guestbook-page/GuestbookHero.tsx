import Image from 'next/image';

export function GuestbookHero({ totalEntries }: { totalEntries?: number }) {
  return (
    <header className="gallery-intro relative isolate min-w-0 bg-surface-50 xl:sticky xl:top-24">
      <div className="flex items-baseline justify-between gap-3 border-b border-surface-300 pb-3 text-surface-600">
        <span className="text-xl font-semibold text-surface-900 sm:text-2xl">Guestbook</span>
        {totalEntries !== undefined && (
          <p className="text-sm tabular-nums">전체 {totalEntries.toLocaleString('ko-KR')}개</p>
        )}
      </div>
      <div className="relative mt-5 min-h-24 sm:min-h-40 sm:pr-60 xl:mt-8 xl:min-h-0 xl:pr-0">
        <h1 className="pr-28 text-2xl font-bold leading-snug sm:pr-0 text-surface-900 sm:text-3xl xl:text-4xl xl:leading-tight">
          <span data-testid="guestbook-title">
            방명록을 <span className="block sm:inline xl:block">남겨주세요.</span>
          </span>
        </h1>
        <p className="mt-3 break-keep text-sm leading-6 text-surface-600 sm:text-base sm:leading-7 xl:mt-4">
          짧은 인사도, 읽은 글에 대한 생각도 좋아요.
        </p>
        <Image
          aria-hidden
          alt=""
          src="/images/guestbook-plane.webp"
          width={960}
          height={640}
          unoptimized
          loading="eager"
          className="guestbook-plane pointer-events-none absolute top-0 right-2 h-auto w-28 select-none mix-blend-multiply sm:w-56 xl:static xl:mx-auto xl:mt-10 xl:w-11/12"
        />
      </div>
    </header>
  );
}
