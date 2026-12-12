'use client';

import { useState } from 'react';
import { formatDateTime, formatRelativeTime } from '@/shared/lib/format-utils';
import type { GuestbookEntry } from '@/shared/model/types/guestbook';

interface GuestbookEntryCardProps {
  entry: GuestbookEntry;
  isAdmin: boolean;
  isReplying: boolean;
  onDelete: (entryId: string) => void;
  onReply: (entryId: string, content: string) => Promise<boolean>;
}

export function GuestbookEntryCard({
  entry,
  isAdmin,
  isReplying,
  onDelete,
  onReply,
}: GuestbookEntryCardProps) {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  const canReply = isAdmin && !entry.reply;

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReplying || !replyContent.trim()) return;
    if (!(await onReply(entry.id, replyContent.trim()))) return;
    setReplyContent('');
    setIsComposerOpen(false);
  };

  return (
    <article data-testid="guestbook-entry" className="min-w-0 py-5 wrap-anywhere">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-surface-900">{entry.authorName}</span>
            {entry.isAdmin && <span className="text-xs font-semibold text-sky-800">관리자</span>}
          </div>
          <p className="mt-1 text-xs text-surface-600" title={formatDateTime(entry.createdAt)}>
            {formatRelativeTime(entry.createdAt)}
          </p>
        </div>

        {entry.canDelete && (
          <button
            onClick={() => onDelete(entry.id)}
            data-testid="guestbook-delete"
            className="min-h-11 px-3 text-sm text-surface-600 hover:text-red-700"
          >
            삭제
          </button>
        )}
      </div>

      <p className="mt-4 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-surface-700">
        {entry.content}
      </p>

      {entry.reply && (
        <div className="mt-4 border-l-2 border-sky-600 pl-4 py-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-surface-900">주인장 답글</span>
            <span
              className="text-xs text-surface-600"
              title={formatDateTime(entry.reply.repliedAt)}
            >
              {formatRelativeTime(entry.reply.repliedAt)}
            </span>
          </div>
          <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-surface-800">
            {entry.reply.content}
          </p>
        </div>
      )}

      {canReply && (
        <div className="mt-3">
          {isComposerOpen ? (
            <form onSubmit={handleSubmitReply} className="flex flex-wrap justify-end gap-2">
              <input
                type="text"
                aria-label="방명록 답글"
                disabled={isReplying}
                value={replyContent}
                onChange={e => setReplyContent(e.target.value)}
                placeholder="답글을 입력하세요..."
                maxLength={500}
                autoFocus
                className="w-full min-w-0 rounded-lg border border-surface-300 bg-white px-3 py-2 text-base sm:flex-1 focus:outline-hidden focus:ring-1 focus:ring-surface-400"
              />
              <button
                type="submit"
                disabled={isReplying || !replyContent.trim()}
                className="min-h-11 rounded-lg bg-surface-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-surface-800 disabled:opacity-50"
              >
                {isReplying ? '등록 중' : '등록'}
              </button>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="min-h-11 rounded-lg border border-surface-200 px-3 py-2 text-xs font-semibold text-surface-600 hover:text-surface-900"
              >
                취소
              </button>
            </form>
          ) : (
            <button
              onClick={() => setIsComposerOpen(true)}
              data-testid="guestbook-reply-open"
              className="min-h-11 rounded-lg border border-surface-300 px-3 py-1.5 text-xs font-semibold text-surface-600 transition-colors hover:border-surface-900 hover:text-surface-900"
            >
              답글 남기기
            </button>
          )}
        </div>
      )}
    </article>
  );
}
