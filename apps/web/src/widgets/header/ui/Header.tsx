'use client';

import { usePathname } from 'next/navigation';
import { isAdminPath } from '@/shared/config/adminNavigation';
import { Bot } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, type MotionProps } from 'motion/react';
import { useUiStore } from '@/shared/model/uiStore';
import { useLogout } from '@/entities/user';
import { useState, useEffect } from 'react';
import { useViewer } from '@/entities/user';
import { usePerformanceMode } from '@/shared/model/usePerformanceMode';

export function Header() {
  const pathname = usePathname();
  const admin = isAdminPath(pathname);
  const { isReady, isAuthenticated, role } = useViewer();
  const { toggleSidebar } = useUiStore();
  const logout = useLogout();
  const [isScrolled, setIsScrolled] = useState(false);
  const { allowRichEffects, isTouchDevice } = usePerformanceMode();

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 20;
      setIsScrolled(prev => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Blog', href: '/blog' },
    { label: 'Feed', href: '/feed' },
    { label: 'Product', href: '/product' },
    { label: 'Admin Night', href: '/admin-night' },
    { label: 'Vault', href: '/vault' },
    { label: 'Guestbook', href: '/guestbook' },
    { label: 'Info', href: '/info' },
  ];

  const headerMotionProps: MotionProps = allowRichEffects
    ? {
        initial: { y: -100 },
        animate: { y: 0 },
        transition: { type: 'spring', stiffness: 300, damping: 30 },
      }
    : {};

  return (
    <motion.header
      data-chat-maximize-top
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        admin
          ? 'bg-white border-b border-surface-200'
          : isTouchDevice
            ? isScrolled
              ? 'bg-white/95 shadow-xs border-b border-surface-100'
              : 'bg-white/92 border-b border-surface-100/80'
            : isScrolled
              ? 'bg-white/80 backdrop-blur-xl shadow-gallery'
              : 'bg-white/50 backdrop-blur-lg'
      }`}
      {...headerMotionProps}
    >
      <div className="px-4 sm:px-8 lg:px-12 h-16">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center gap-3 sm:gap-8 min-w-0">
            <button
              onClick={toggleSidebar}
              data-testid="sidebar-toggle"
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-surface-100 transition-colors text-surface-900"
              aria-label="Toggle sidebar"
            >
              <svg
                aria-hidden="true"
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <Link href="/" className="group relative flex items-center gap-2 sm:gap-3 min-w-0">
              <Image
                src="/logo.svg"
                alt="KSCOLD Logo"
                width={32}
                height={32}
                className="group-hover:scale-110 transition-transform duration-500 will-change-transform"
              />
              <span className="relative hidden min-[341px]:inline text-lg sm:text-2xl font-sans font-black tracking-tighter text-surface-900 z-10 group-hover:text-surface-600 transition-colors truncate">
                KSCOLD
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {(admin
                ? navItems.filter(item => ['/blog', '/feed', '/vault'].includes(item.href))
                : navItems
              ).map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  className="relative px-4 py-2 text-sm font-medium text-surface-500 hover:text-surface-900 transition-colors group overflow-hidden rounded-full"
                >
                  <span className="relative z-10">{item.label}</span>
                  <div className="absolute inset-0 bg-surface-100 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 w-full h-px bg-linear-to-r from-transparent via-surface-900 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {admin && role === 'ADMIN' && (
              <button
                type="button"
                aria-label="AI Agent 열기"
                title="AI Agent 열기"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md text-sm font-semibold text-sky-800 hover:bg-sky-50"
                onClick={() => {
                  const url = new URL(window.location.href);
                  url.searchParams.set('chat', 'open');
                  window.history.replaceState(null, '', url);
                }}
              >
                <Bot size={19} aria-hidden />
                <span className="hidden sm:inline">Agent</span>
              </button>
            )}
            {!isReady ? (
              <div className="h-9 w-[76px]" data-testid="header-auth-loading" aria-hidden="true" />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-2 sm:gap-4">
                {role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    data-testid="admin-header-link"
                    className="hidden sm:inline-flex items-center rounded-full border border-surface-200 px-3 py-1.5 text-xs font-semibold text-surface-900 hover:bg-surface-100 transition-colors sm:px-4 sm:py-2 sm:text-sm"
                  >
                    {admin ? '대시보드' : 'Admin'}
                  </Link>
                )}
                <Link
                  href="/settings/profile"
                  className="p-2 text-surface-500 hover:text-surface-900 hover:bg-surface-100 rounded-full transition-colors"
                  title="프로필 설정"
                >
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                    />
                  </svg>
                </Link>
                <button
                  onClick={logout}
                  className="px-1.5 py-1.5 text-[11px] font-medium text-surface-500 hover:text-surface-900 transition-colors sm:px-4 sm:py-2 sm:text-sm"
                >
                  {admin ? '로그아웃' : 'Logout'}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                data-testid="header-login-btn"
                className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-surface-900 hover:bg-surface-800 transition-colors rounded-full"
              >
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
