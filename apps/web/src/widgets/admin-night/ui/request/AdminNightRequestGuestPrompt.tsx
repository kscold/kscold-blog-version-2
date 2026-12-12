import Link from 'next/link';
import { LogIn } from 'lucide-react';

export function AdminNightRequestGuestPrompt() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href="/login?redirect=%2Fadmin-night%23admin-night-request"
        data-testid="admin-night-request-login"
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-900 px-5 text-sm font-semibold text-white hover:bg-surface-800"
      >
        <LogIn size={16} aria-hidden="true" />
        로그인하고 신청하기
      </Link>
      <Link
        href="/guestbook"
        data-testid="admin-night-hero-secondary"
        className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-surface-700 hover:bg-surface-100"
      >
        방명록
      </Link>
    </div>
  );
}
