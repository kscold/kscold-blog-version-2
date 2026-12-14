import { BlogArchive, type BlogArchiveProps } from '@/widgets/blog/archive';

export function BlogPageView({ archive }: { archive: BlogArchiveProps }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-surface-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <header className="gallery-intro mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-surface-300 pb-5 sm:mb-9 sm:pb-6">
          <h1 className="font-serif text-5xl font-normal text-surface-900 sm:text-6xl">Archive.</h1>
          <p className="break-keep text-sm text-surface-600 sm:text-base">
            개발자 김승찬의 기술 블로그
          </p>
        </header>

        <BlogArchive {...archive} />
      </div>
    </div>
  );
}
