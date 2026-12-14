import { FeedArchive } from '@/widgets/feed/archive';

export function FeedPageView() {
  return (
    <div className="min-h-screen bg-surface-50">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <header className="gallery-intro mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-surface-300 pb-5 sm:mb-9 sm:pb-6">
          <h1 className="font-serif text-5xl font-normal text-surface-900 sm:text-6xl">Feed</h1>
          <p className="break-keep text-sm text-surface-600 sm:text-base">일상과 개발 이야기</p>
        </header>

        <FeedArchive />
      </div>
    </div>
  );
}
