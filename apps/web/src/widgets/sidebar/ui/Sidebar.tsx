'use client';

import { ChevronDown, FolderClosed } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useCategories } from '@/entities/category';
import { useTagIndex } from '@/entities/tag';
import { useUiStore } from '@/shared/model/uiStore';
import { useViewer } from '@/entities/user';
import { usePerformanceMode } from '@/shared/model/usePerformanceMode';
import { isSystemTagName } from '@/shared/lib/tags';
import { ADMIN_JOBS, isAdminPath } from '@/shared/config/adminNavigation';
import { SidebarMobileNav } from '@/widgets/sidebar/ui/SidebarMobileNav';
import { SidebarCategories } from '@/widgets/sidebar/ui/SidebarCategories';
import { SidebarTags } from '@/widgets/sidebar/ui/SidebarTags';

// 관리 메뉴는 관리자가 관리자 화면에 들어왔을 때만 내려받아 공개 화면 번들에 싣지 않는다.
const SidebarAdminNav = dynamic(() => import('@/widgets/sidebar/ui/SidebarAdminNav'));

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const { role } = useViewer();
  const { isTouchDevice, isDesktopViewport, allowRichEffects, reduceMotion } = usePerformanceMode();
  const pathname = usePathname();
  const isVaultPage = pathname.startsWith('/vault');
  const showAdminNav = role === 'ADMIN' && isAdminPath(pathname);
  // 관리자 화면에서는 공개 카테고리·태그를 그리지 않으므로 불러오지도 않는다.
  const shouldLoadSidebarData =
    !isAdminPath(pathname) && (sidebarOpen || (isDesktopViewport && !isVaultPage));
  const { data: categories } = useCategories(undefined, shouldLoadSidebarData);
  const { data: tagIndex, isLoading: isTagsLoading } = useTagIndex(
    undefined,
    shouldLoadSidebarData
  );

  const tags = (tagIndex ?? []).filter(tag => !isSystemTagName(tag.name) && tag.totalCount > 0);
  const useSolidSurface = isTouchDevice || !allowRichEffects;
  const closeSidebar = () => setSidebarOpen(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname, setSidebarOpen]);

  const mobileLinks = [
    ...(role === 'ADMIN' ? [{ label: 'Admin', href: '/admin' }] : []),
    { label: 'Home', href: '/' },
    { label: 'Blog', href: '/blog' },
    { label: 'Feed', href: '/feed' },
    { label: 'Product', href: '/product' },
    { label: 'Admin Night', href: '/admin-night' },
    { label: 'Vault', href: '/vault' },
    { label: 'Guestbook', href: '/guestbook' },
    { label: 'Info', href: '/info' },
  ];

  const asideBaseClass = showAdminNav
    ? 'fixed top-16 left-0 bottom-0 w-64 max-w-full z-40 overflow-y-auto bg-surface-50 border-r border-surface-200'
    : `fixed top-[88px] left-4 bottom-4 w-56 z-40 overflow-y-auto ${
        useSolidSurface
          ? 'bg-white border border-surface-200 rounded-2xl shadow-md'
          : 'bg-white/60 backdrop-blur-xl border border-surface-200/50 rounded-2xl shadow-xs'
      }`;

  const renderContent = (mobile: boolean) => (
    <div className={showAdminNav ? 'px-3 py-4 space-y-5' : 'p-5 space-y-6 relative'}>
      {/* 모바일 네비게이션 링크 */}
      {mobile && !showAdminNav && <SidebarMobileNav links={mobileLinks} />}

      {showAdminNav ? (
        <>
          <SidebarAdminNav pathname={pathname} />
          {mobile && <SidebarMobileNav links={mobileLinks} />}
        </>
      ) : (
        <>
          {role === 'ADMIN' && (
            <nav aria-label="관리자 메뉴" className="border-b border-surface-200 pb-4">
              <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-2 text-sm font-semibold text-surface-700 hover:bg-surface-100 [&::-webkit-details-marker]:hidden">
                  <FolderClosed size={16} aria-hidden="true" />
                  내 문서
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="ml-auto group-open:rotate-180"
                  />
                </summary>
                {[
                  { href: '/admin/documents', label: '개인 문서함', key: 'documents' },
                  ADMIN_JOBS,
                  { href: '/admin/documents/resumes', label: '이력서 관리', key: 'resumes' },
                  { href: '/admin/documents/sources', label: '경력 소스 관리', key: 'sources' },
                  { href: '/admin/documents/stories', label: '스토리 관리', key: 'stories' },
                ].map(link => (
                  <a
                    key={link.href}
                    href={link.href}
                    data-testid={`admin-${link.key}-sidebar-link`}
                    aria-current={pathname === link.href ? 'page' : undefined}
                    className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      pathname === link.href
                        ? 'bg-surface-900 text-white'
                        : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </details>
            </nav>
          )}

          <SidebarCategories categories={categories} />

          <SidebarTags tags={tags} isLoading={isTagsLoading} />
        </>
      )}
    </div>
  );

  return (
    <>
      {/* 모바일 딤 오버레이 */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className={`fixed inset-0 z-40 lg:hidden ${useSolidSurface ? 'bg-surface-900/20' : 'bg-surface-900/10 backdrop-blur-sm'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={closeSidebar}
          />
        )}
      </AnimatePresence>

      {/* 모바일 사이드바: 슬라이드 인/아웃 */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            className={`${asideBaseClass} lg:hidden`}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 500, damping: 40, mass: 0.6 }
            }
          >
            {renderContent(true)}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 데스크톱 사이드바는 Vault 페이지를 제외하고 표시한다. */}
      {!isVaultPage && (
        <aside data-chat-maximize-left className={`${asideBaseClass} hidden lg:block`}>
          {renderContent(false)}
        </aside>
      )}
    </>
  );
}
