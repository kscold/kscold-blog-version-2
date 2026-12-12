import { FeedArchive } from '@/widgets/feed/archive';

export function FeedPageView() {
  return (
    <div className="min-h-screen bg-surface-50">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-6 text-center">
          <h1 className="text-4xl font-sans font-bold text-surface-900 mb-2">Feed</h1>
          <p className="text-sm text-surface-600 font-medium">일상과 개발 이야기</p>
        </div>

        <FeedArchive />
      </div>
    </div>
  );
}
