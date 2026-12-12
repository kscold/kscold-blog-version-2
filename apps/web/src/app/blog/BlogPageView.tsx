import { BlogArchive, type BlogArchiveProps } from '@/widgets/blog/archive';

export function BlogPageView({ archive }: { archive: BlogArchiveProps }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-surface-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="text-4xl sm:text-5xl font-sans font-bold text-surface-900 mb-2">
            Archive.
          </h1>
          <p className="text-sm sm:text-base text-surface-600 break-keep">
            개발자 김승찬의 기술 블로그
          </p>
        </div>

        <BlogArchive {...archive} />
      </div>
    </div>
  );
}
