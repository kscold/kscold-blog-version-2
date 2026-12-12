'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { isAdminPath } from '@/shared/config/adminNavigation';
import { openAgentChat } from '@/features/chat';
import { Bot, Menu, MessageCircleMore, UserRound } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useUiStore } from '@/shared/model/uiStore';
import { useLogout, useViewer } from '@/entities/user';

export function Header() {
  const pathname = usePathname();
  const admin = isAdminPath(pathname);
  const { isReady, isAuthenticated, role } = useViewer();
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const logout = useLogout();
  const [leaving, setLeaving] = useState(false);
  const navItems = [
    { label: 'Blog', href: '/blog' },
    { label: 'Feed', href: '/feed' },
    { label: 'Product', href: '/product' },
    { label: 'Admin Night', href: '/admin-night' },
    { label: 'Vault', href: '/vault' },
    { label: 'Guestbook', href: '/guestbook' },
    { label: 'Info', href: '/info' },
  ];

  return (
    <header
      data-chat-maximize-top
      className="fixed inset-x-0 top-0 z-50 border-b border-surface-200 bg-white [&_a:focus-visible]:outline-2 [&_button:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-sky-700"
    >
      <div className="h-16 px-4 sm:px-6 xl:px-12">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center gap-2 sm:gap-4 xl:gap-8 min-w-0">
            <button
              type="button"
              onClick={toggleSidebar}
              data-testid="sidebar-toggle"
              className="lg:hidden inline-flex size-11 shrink-0 -ml-3 items-center justify-center rounded-lg hover:bg-surface-100 active:bg-surface-200 text-surface-900"
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? '메뉴 닫기' : '메뉴 열기'}
            >
              <Menu aria-hidden size={22} />
            </button>

            <Link
              href="/"
              aria-label="KSCOLD 홈"
              className="group flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-sm sm:gap-2"
            >
              <Image
                src="/logo.svg"
                alt="KSCOLD Logo"
                width={32}
                height={32}
                className="size-7 shrink-0 sm:size-8"
              />
              <span className="hidden min-[350px]:inline text-base sm:text-xl xl:text-2xl font-bold text-surface-900 group-hover:text-surface-600">
                KSCOLD
              </span>
            </Link>

            <nav aria-label="주 메뉴" className="hidden lg:flex items-center gap-1">
              {(admin
                ? navItems.filter(item => ['/blog', '/feed', '/vault'].includes(item.href))
                : navItems
              ).map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  aria-current={
                    pathname === item.href || pathname.startsWith(item.href + '/')
                      ? 'page'
                      : undefined
                  }
                  className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 xl:px-4 text-sm text-surface-700 hover:bg-surface-100 hover:text-surface-900 active:bg-surface-200 aria-[current=page]:font-semibold aria-[current=page]:text-sky-800 aria-[current=page]:bg-sky-50"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 xl:gap-4 shrink-0">
            {!admin && (
              <button
                type="button"
                aria-label="KSCOLD 대화 열기"
                aria-haspopup="dialog"
                className={`group bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] right-6 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-surface-700 transition-colors hover:bg-surface-100 active:bg-surface-200 min-[1440px]:fixed min-[1440px]:size-14 min-[1440px]:bg-surface-900 min-[1440px]:text-white min-[1440px]:shadow-md min-[1440px]:hover:bg-surface-800 ${pathname.startsWith('/vault') ? 'max-lg:hidden' : ''}`}
                onClick={event => openAgentChat(event.currentTarget)}
              >
                <MessageCircleMore size={21} className="min-[1440px]:size-7" aria-hidden />
                <span
                  aria-hidden="true"
                  className="absolute bottom-full right-0 mb-2 hidden whitespace-nowrap rounded-lg bg-surface-900 px-3 py-2 text-xs font-semibold text-white min-[1440px]:group-hover:block min-[1440px]:group-focus-visible:block"
                >
                  Agent에게 묻기
                </span>
              </button>
            )}
            {admin && role === 'ADMIN' && (
              <button
                type="button"
                aria-label="AI Agent 열기"
                aria-haspopup="dialog"
                title="AI Agent 열기"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full text-sm font-semibold text-sky-800 hover:bg-sky-50 focus-visible:bg-sky-50 active:bg-sky-100"
                onClick={event => openAgentChat(event.currentTarget)}
              >
                <Bot size={19} aria-hidden />
                <span className="hidden sm:inline">Agent</span>
              </button>
            )}
            {!isReady ? (
              <div className="h-9 w-[76px]" data-testid="header-auth-loading" aria-hidden="true" />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-1 sm:gap-2 xl:gap-4">
                {role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    data-testid="admin-header-link"
                    className="hidden sm:inline-flex min-h-10 items-center rounded-full border border-surface-200 px-3 py-1.5 text-xs font-semibold text-surface-900 hover:bg-surface-100 transition-colors xl:px-4 sm:py-2 sm:text-sm"
                  >
                    {admin ? '대시보드' : 'Admin'}
                  </Link>
                )}
                <Link
                  href="/settings/profile"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-surface-600 hover:bg-surface-100 hover:text-surface-900 active:bg-surface-200"
                  title="프로필 설정"
                  aria-label="프로필 설정"
                >
                  <UserRound aria-hidden size={19} />
                </Link>
                <button
                  type="button"
                  disabled={leaving}
                  aria-busy={leaving}
                  onClick={() => {
                    setLeaving(true);
                    void logout().finally(() => setLeaving(false));
                  }}
                  className="min-h-11 disabled:cursor-wait disabled:opacity-60 px-1.5 py-1.5 text-xs font-medium text-surface-600 hover:text-surface-900 transition-colors sm:px-3 sm:py-2 sm:text-sm"
                >
                  {admin ? '로그아웃' : 'Logout'}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                data-testid="header-login-btn"
                className="inline-flex min-h-10 items-center px-5 py-2 text-xs sm:text-sm font-bold text-white bg-surface-900 hover:bg-surface-800 transition-colors rounded-full"
              >
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
