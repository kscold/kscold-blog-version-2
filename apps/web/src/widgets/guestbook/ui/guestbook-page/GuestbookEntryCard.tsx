'use client';

import { CornerDownRight, Reply, Trash2 } from 'lucide-react';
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
    <article
      data-testid="guestbook-entry"
      className="min-w-0 wrap-anywhere rounded-3xl border border-surface-200 bg-white p-5 shadow-gallery sm:p-7"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-base font-bold text-surface-900">{entry.authorName}</span>
          {entry.isAdmin && <span className="text-xs font-semibold text-sky-800">관리자</span>}
          <time
            dateTime={entry.createdAt}
            className="text-xs text-surface-600"
            title={formatDateTime(entry.createdAt)}
          >
            {formatRelativeTime(entry.createdAt)}
          </time>
        </div>

        {entry.canDelete && (
          <button
            onClick={() => onDelete(entry.id)}
            data-testid="guestbook-delete"
            type="button"
            aria-label="방명록 삭제"
            title="방명록 삭제"
            className="-my-3 -mr-3 grid size-11 shrink-0 place-items-center rounded-full text-surface-500 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-4 space-y-4 whitespace-pre-wrap break-keep text-pretty text-base leading-7 text-surface-800 sm:leading-8">
        {entry.content.split(/\r?\n(?:[ \t]*\r?\n)+/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {entry.reply && (
        <div className="mt-5 border-l-2 border-surface-300 pl-4">
          <div className="flex flex-wrap items-center gap-2">
            <CornerDownRight size={16} aria-hidden="true" className="text-surface-600" />
            <span className="text-sm font-semibold text-surface-900">주인장 답글</span>
            <span
              className="text-xs text-surface-600"
              title={formatDateTime(entry.reply.repliedAt)}
            >
              {formatRelativeTime(entry.reply.repliedAt)}
            </span>
          </div>
          <p className="mt-1.5 whitespace-pre-wrap break-keep text-pretty text-sm leading-6 text-surface-700 sm:text-base sm:leading-7">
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
                placeholder="답글을 적어 주세요."
                maxLength={500}
                autoFocus
                className="w-full min-w-0 rounded-2xl border border-surface-500/85 bg-white px-3 py-2 text-base sm:flex-1 focus:outline-hidden focus:ring-1 focus:ring-surface-400"
              />
              <button
                type="submit"
                disabled={isReplying || !replyContent.trim()}
                className="min-h-11 rounded-full bg-surface-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-surface-800 disabled:opacity-50"
              >
                {isReplying ? '등록 중' : '등록'}
              </button>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="min-h-11 rounded-full border border-surface-200 px-3 py-2 text-xs font-semibold text-surface-600 hover:text-surface-900"
              >
                취소
              </button>
            </form>
          ) : (
            <button
              onClick={() => setIsComposerOpen(true)}
              data-testid="guestbook-reply-open"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-surface-200 px-4 py-1.5 text-xs font-semibold text-surface-600 transition-colors hover:border-surface-900 hover:text-surface-900"
            >
              <Reply size={15} aria-hidden="true" />
              답글 남기기
            </button>
          )}
        </div>
      )}
    </article>
  );
}
