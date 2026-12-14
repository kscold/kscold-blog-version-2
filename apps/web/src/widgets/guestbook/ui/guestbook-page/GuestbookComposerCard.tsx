import { LogIn, Send } from 'lucide-react';
import Link from 'next/link';
import type { User } from '@/shared/model/types/user';

interface GuestbookComposerCardProps {
  content: string;
  currentUser: User | null | undefined;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  remainingCharacters: number;
  onChangeContent: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
}

export function GuestbookComposerCard({
  content,
  currentUser,
  isAuthenticated,
  isSubmitting,
  remainingCharacters,
  onChangeContent,
  onSubmit,
}: GuestbookComposerCardProps) {
  if (!isAuthenticated || !currentUser) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-surface-900 px-5 py-4 text-white sm:px-6 sm:py-5">
        <p className="text-sm font-medium">방명록 쓰기</p>
        <Link
          href="/login?redirect=%2Fguestbook"
          data-testid="guestbook-login-cta"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-surface-900 hover:bg-surface-100"
        >
          <LogIn size={16} aria-hidden="true" />
          로그인하고 남기기
        </Link>
      </div>
    );
  }
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3 rounded-3xl bg-surface-900 p-4 text-white sm:p-6"
      aria-label="방명록 작성"
    >
      <label className="block text-sm text-surface-200 wrap-anywhere" htmlFor="guestbook-entry">
        <strong className="font-semibold text-white">{currentUser.displayName}</strong> 이름으로
        공개됩니다.
      </label>
      <textarea
        id="guestbook-entry"
        aria-label="방명록 내용"
        aria-describedby="guestbook-character-count"
        data-testid="guestbook-textarea"
        value={content}
        disabled={isSubmitting}
        onChange={event => onChangeContent(event.target.value)}
        placeholder="남길 말을 적어 주세요."
        maxLength={500}
        rows={3}
        className="block w-full resize-y rounded-2xl border border-white/45 bg-white/10 px-4 py-3 text-base leading-6 text-white placeholder:text-surface-300 focus:border-white focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none"
        aria-required="true"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs tabular-nums text-surface-200" id="guestbook-character-count">
          {remainingCharacters}자 남음
        </p>
        <button
          type="submit"
          data-testid="guestbook-submit"
          disabled={isSubmitting || !content.trim()}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-surface-900 hover:bg-surface-100 active:bg-surface-200 disabled:cursor-not-allowed disabled:bg-surface-300 disabled:text-surface-700"
        >
          <Send size={16} aria-hidden="true" />
          {isSubmitting ? '등록 중' : '방명록 남기기'}
        </button>
      </div>
    </form>
  );
}
