'use client';

import { useState } from 'react';
import { usePaginationScroll } from '@/shared/model/usePaginationScroll';
import { useGuestbookEntries } from '@/entities/guestbook';
import {
  useCreateGuestbookEntry,
  useDeleteGuestbookEntry,
  useReplyGuestbookEntry,
} from '@/features/guestbook';
import { useAuth } from '@/features/auth';
import { useAlert } from '@/shared/model/alertStore';
import { GuestbookHero } from './guestbook-page/GuestbookHero';
import { GuestbookComposerCard } from './guestbook-page/GuestbookComposerCard';
import { GuestbookEntriesSection } from './guestbook-page/GuestbookEntriesSection';

export function GuestbookPageClient() {
  const [page, setPage] = useState(0);
  const [content, setContent] = useState('');
  const { currentUser, isAuthenticated } = useAuth();
  const { data, isLoading, isError, isFetching, refetch } = useGuestbookEntries(page, 12);
  const scrollToPage = usePaginationScroll(page, isLoading);
  const createEntry = useCreateGuestbookEntry();
  const deleteEntry = useDeleteGuestbookEntry();
  const replyEntry = useReplyGuestbookEntry();
  const alert = useAlert();

  const isAdmin = currentUser?.role === 'ADMIN';
  const entries = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const remainingCharacters = 500 - content.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createEntry.isPending || !content.trim()) return;

    try {
      await createEntry.mutateAsync({ content: content.trim() });
      setContent('');
      alert.success('방명록을 남겼습니다');
      scrollToPage(0, setPage);
    } catch (err) {
      const message = err instanceof Error ? err.message : '방명록 작성에 실패했습니다';
      alert.error(message);
    }
  };

  const handleDelete = async (entryId: string) => {
    if (
      deleteEntry.isPending ||
      !window.confirm('이 방명록을 삭제할까요? 삭제하면 되돌릴 수 없습니다.')
    )
      return;
    try {
      await deleteEntry.mutateAsync(entryId);
      if (page > 0 && entries.length === 1) scrollToPage(page - 1, setPage);
      alert.success('방명록을 삭제했습니다');
    } catch (err) {
      const message = err instanceof Error ? err.message : '방명록 삭제에 실패했습니다';
      alert.error(message);
    }
  };

  const handleReply = async (entryId: string, replyContent: string) => {
    try {
      await replyEntry.mutateAsync({ entryId, content: replyContent });
      alert.success('답글을 남겼습니다');
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : '답글 작성에 실패했습니다';
      alert.error(message);
      return false;
    }
  };

  return (
    <div className="guestbook mx-auto grid w-full max-w-6xl items-start gap-5 px-5 py-7 **:focus-visible:outline-2 **:focus-visible:outline-sky-700 **:focus-visible:outline-offset-2 sm:gap-7 sm:px-6 sm:py-10 lg:px-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] xl:gap-14 xl:py-14">
      <GuestbookHero totalEntries={data?.totalElements} />
      <div className="min-w-0 space-y-4 sm:space-y-5">
        <GuestbookComposerCard
          content={content}
          currentUser={currentUser}
          isAuthenticated={isAuthenticated}
          isSubmitting={createEntry.isPending}
          remainingCharacters={remainingCharacters}
          onChangeContent={setContent}
          onSubmit={handleSubmit}
        />

        <section aria-label="방문자 글" className="min-w-0">
          {isError && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-3 rounded-3xl border border-surface-200 bg-white px-5 py-3 text-sm text-surface-800"
            >
              방명록을 불러오지 못했습니다.
              <button
                disabled={isFetching}
                onClick={() => void refetch()}
                type="button"
                className="min-h-11 font-semibold underline active:text-sky-800 disabled:opacity-50"
              >
                다시 불러오기
              </button>
            </div>
          )}
          {(!isError || data) && (
            <GuestbookEntriesSection
              entries={entries}
              isLoading={isLoading}
              page={page}
              totalPages={totalPages}
              isAdmin={isAdmin}
              isReplying={replyEntry.isPending}
              onDelete={handleDelete}
              onReply={handleReply}
              onPageChange={next => scrollToPage(next, setPage)}
            />
          )}
        </section>
      </div>
    </div>
  );
}
