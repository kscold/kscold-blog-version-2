import { CalendarDays, Moon } from 'lucide-react';
import { ADMIN_NIGHT_HERO_TITLE } from '@/widgets/admin-night/lib/adminNight';

export function AdminNightHeroSection() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-surface-200 bg-white p-5 shadow-xs sm:rounded-4xl sm:p-8">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-semibold text-sky-800">
          <Moon size={17} aria-hidden="true" />
          Admin Night
        </p>
        <h1 className="mt-3 text-balance break-keep text-2xl font-bold leading-snug text-surface-900 sm:text-4xl sm:leading-tight">
          {ADMIN_NIGHT_HERO_TITLE}
        </h1>
        <p className="mt-2 break-keep text-sm leading-6 text-surface-600 sm:text-base">
          밀린 메일 답장이나 블로그 초안처럼, 미뤄 둔 일 하나를 가져와 각자 작업해요.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          href="#admin-night-request"
          data-testid="admin-night-hero-primary"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-surface-900 px-5 text-sm font-semibold text-white hover:bg-surface-800"
        >
          참여 신청
        </a>
        <a
          href="#admin-night-calendar"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-200 px-4 text-sm font-semibold text-surface-800 hover:bg-surface-50"
        >
          <CalendarDays aria-hidden="true" size={16} />
          이번 주 일정
        </a>
      </div>
    </header>
  );
}
