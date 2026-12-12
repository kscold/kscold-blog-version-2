import { Skeleton } from '@/shared/ui/Skeleton';

export default function AdminNightLoading() {
  return (
    <div
      className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8"
      aria-busy="true"
    >
      <Skeleton className="h-56 rounded-3xl sm:h-48 sm:rounded-4xl" />
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Skeleton className="h-64 rounded-3xl" />
        <div className="space-y-4 sm:space-y-6">
          <Skeleton className="h-60 rounded-3xl" />
          <Skeleton className="h-24 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
