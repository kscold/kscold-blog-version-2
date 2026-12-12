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
      <Link
        href="/login?redirect=%2Fguestbook"
        data-testid="guestbook-login-cta"
        className="inline-flex min-h-11 items-center rounded-lg bg-surface-900 px-5 text-sm font-semibold text-white hover:bg-surface-800 active:bg-surface-700"
      >
        로그인하고 남기기
      </Link>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3" aria-label="방명록 작성">
      <label
        className="block text-sm font-medium text-surface-800 wrap-anywhere"
        htmlFor="guestbook-entry"
      >
        {currentUser.displayName} 이름으로 공개됩니다.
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
        rows={4}
        className="block w-full resize-y rounded-lg border border-surface-300 bg-white px-4 py-3 text-base leading-6 text-surface-900 placeholder:text-surface-600 focus:ring-2 focus:ring-sky-700"
        required
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm tabular-nums text-surface-600" id="guestbook-character-count">
          {remainingCharacters}자 남음
        </p>
        <button
          type="submit"
          data-testid="guestbook-submit"
          disabled={isSubmitting || !content.trim()}
          className="inline-flex min-h-11 items-center rounded-lg bg-surface-900 px-5 text-sm font-semibold text-white hover:bg-surface-800 active:bg-surface-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? '등록 중' : '방명록 남기기'}
        </button>
      </div>
    </form>
  );
}
