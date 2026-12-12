import { Pagination } from '@/shared/ui/Pagination';
import type { GuestbookEntry } from '@/shared/model/types/guestbook';
import { GuestbookEntryCard } from './GuestbookEntryCard';

interface GuestbookEntriesSectionProps {
  entries: GuestbookEntry[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  isAdmin: boolean;
  isReplying: boolean;
  onDelete: (entryId: string) => void;
  onReply: (entryId: string, content: string) => Promise<boolean>;
  onPageChange: (page: number) => void;
}

export function GuestbookEntriesSection({
  entries,
  isLoading,
  page,
  totalPages,
  isAdmin,
  isReplying,
  onDelete,
  onReply,
  onPageChange,
}: GuestbookEntriesSectionProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="h-28 motion-safe:animate-pulse rounded-3xl bg-surface-100" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div
        data-testid="guestbook-empty-state"
        className="rounded-3xl border border-dashed border-surface-300 bg-white py-10 text-center text-sm text-surface-700"
      >
        첫 번째 인사를 남겨주세요.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {entries.map(entry => (
          <GuestbookEntryCard
            key={entry.id}
            entry={entry}
            isAdmin={isAdmin}
            isReplying={isReplying}
            onDelete={onDelete}
            onReply={onReply}
          />
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </div>
  );
}
