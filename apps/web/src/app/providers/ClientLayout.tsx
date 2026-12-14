'use client';

import { usePathname, useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { Header } from '@/widgets/header';
import { Sidebar } from '@/widgets/sidebar';
import { AlertToast } from '@/shared/ui/AlertToast';
import { CustomCursor } from '@/shared/ui/CustomCursor';
import { ScrollProgress } from '@/shared/ui/ScrollProgress';
import { ViewerProvider } from '@/shared/model/ViewerProvider';
import type { InitialViewer } from '@/shared/lib/initialViewer';
import { PageVisitTracker } from '@/shared/analytics/PageVisitTracker';
import { isAdminPath } from '@/shared/config/adminNavigation';
import { isStandalonePage, usesNativeCursor } from '@/shared/config/standalonePages';

const FloatingChatWidget = dynamic(
  () => import('@/widgets/chat').then(module => module.FloatingChatWidget),
  { ssr: false }
);

interface ClientLayoutProps {
  children: React.ReactNode;
  footer: React.ReactNode;
  initialViewer: InitialViewer;
}

export function ClientLayout({ children, footer, initialViewer }: ClientLayoutProps) {
  const pathname = usePathname();
  const params = useParams();
  const isVaultPage = pathname.startsWith('/vault');
  // 관리자 화면은 고정 헤더에서만 대화를 연다.
  const isAdminPage = isAdminPath(pathname);
  const isPrivatePdfPage = /^\/admin\/documents\/[^/]+\/view\/?$/.test(pathname);

  // 지원용 정적 화면에는 공개 메뉴·방문 추적·전역 검색 Agent를 붙이지 않는다.
  if (isStandalonePage(params, pathname)) return children;

  // 비공개 문서는 별도 읽기 화면에서 열고, 공개 Agent와 장식 커서는 붙이지 않는다.
  if (isPrivatePdfPage) {
    return (
      <ViewerProvider initialViewer={initialViewer}>
        {children}
        <AlertToast />
      </ViewerProvider>
    );
  }

  return (
    <ViewerProvider initialViewer={initialViewer}>
      <div
        data-blog-shell=""
        data-workspace={isAdminPage ? 'admin' : undefined}
        className={`flex flex-col relative z-0 ${isVaultPage ? 'h-dvh overflow-hidden' : 'min-h-screen'}`}
      >
        <PageVisitTracker />
        <ScrollProgress />
        <Header />
        <div
          className={`flex flex-1 w-full ${isVaultPage ? 'mt-16 h-[calc(100dvh-4rem)] overflow-hidden' : 'pt-16'}`}
        >
          <Sidebar />
          <main
            className={`flex-1 min-w-0 flex flex-col w-full relative ${
              !isVaultPage ? 'lg:pl-64 min-h-[calc(100vh-4rem)]' : 'h-full'
            }`}
          >
            {isVaultPage ? (
              <div className="flex-1 h-full w-full relative">{children}</div>
            ) : (
              <>
                <div className="flex-1 flex flex-col">{children}</div>
                {!isAdminPage && footer}
              </>
            )}
          </main>
        </div>
        <Suspense fallback={null}>
          <FloatingChatWidget />
        </Suspense>
        <AlertToast />
        {/* 강의 자료 화면은 참가자가 커서를 놓치지 않도록 기본 화살표를 쓴다. */}
        {!usesNativeCursor(pathname) && <CustomCursor />}
      </div>
    </ViewerProvider>
  );
}
