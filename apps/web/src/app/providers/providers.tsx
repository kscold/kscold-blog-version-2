'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { RefreshCw } from 'lucide-react';
import { useParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/entities/user';
import { apiClient } from '@/shared/api/api-client';
import { changedSessionInOtherTab, hasLegacyAuthTokens } from '@/shared/lib/authTokenStorage';
import { subscribeAuthSessionBridge } from '@/shared/model/authSessionBridge';
import type { User } from '@/shared/model/types/user';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { SessionIdentityContext } from '@/shared/model/SessionIdentity';
import { isStandalonePage } from '@/shared/config/standalonePages';

const ReactQueryDevtools =
  process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_QUERY_DEVTOOLS !== 'false'
    ? dynamic(
        () => import('@tanstack/react-query-devtools').then(module => module.ReactQueryDevtools),
        { ssr: false }
      )
    : () => null;

export function Providers({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  // 별도 공유 페이지는 저장된 계정이 있어도 세션 복구·전역 구독을 시작하지 않는다.
  if (isStandalonePage(params, pathname)) return children;
  return <ApplicationProviders>{children}</ApplicationProviders>;
}

function ApplicationProviders({ children }: { children: React.ReactNode }) {
  const viewerId = useAuthStore(state => state.user?.id ?? 'anonymous');
  const [sessionChanged, setSessionChanged] = useState(false);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  useEffect(() => {
    const restore = new AbortController();
    const onStorage = (event: StorageEvent) => {
      if (!changedSessionInOtherTab(event, useAuthStore.getState().user)) return;
      // 이전 탭에서 로그아웃이나 setUser를 다시 호출하면 새 탭의 계정까지 덮어쓴다.
      restore.abort();
      setSessionChanged(true);
      queryClient.clear();
    };
    window.addEventListener('storage', onStorage);
    const unsubscribe = subscribeAuthSessionBridge({
      onSessionCleared: () => {
        if (restore.signal.aborted) return;
        useAuthStore.getState().clearAuth();
        queryClient.clear();
      },
    });

    const restoreSession = async () => {
      await Promise.resolve(useAuthStore.persist.rehydrate());
      if (restore.signal.aborted) return;
      const storedUser = useAuthStore.getState().user;

      if (!storedUser && !hasLegacyAuthTokens()) {
        return;
      }

      if (!(await apiClient.migrateLegacySession())) {
        throw new Error('기존 세션을 안전한 쿠키로 전환하지 못했습니다.');
      }

      if (restore.signal.aborted) return;
      const user = await apiClient.get<User>('/auth/me', { signal: restore.signal });
      if (restore.signal.aborted) return;
      useAuthStore.getState().setUser(user);
      queryClient.setQueryData(['auth', 'me'], user);
    };

    void restoreSession()
      .catch(() => {
        if (restore.signal.aborted) return;
        apiClient.clearSession();
        queryClient.clear();
      })
      .finally(() => {
        if (!restore.signal.aborted) useAuthStore.getState().setHasHydrated(true);
      });

    return () => {
      restore.abort();
      window.removeEventListener('storage', onStorage);
      unsubscribe();
    };
  }, [queryClient]);

  if (sessionChanged) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-start justify-center gap-5 px-6 text-surface-900">
        <div role="alert">
          <h1 className="text-xl font-bold">다른 탭에서 로그인 상태가 바뀌었습니다.</h1>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-surface-900 px-4 text-sm font-semibold text-white hover:bg-surface-700 active:bg-surface-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          onClick={() => window.location.reload()}
        >
          <RefreshCw aria-hidden size={16} /> 로그인 상태 다시 확인
        </button>
      </main>
    );
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SessionIdentityContext.Provider value={viewerId}>
          {children}
        </SessionIdentityContext.Provider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
