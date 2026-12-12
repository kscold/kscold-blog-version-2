'use client';

import { useMutation } from '@tanstack/react-query';
import { Clock3, LoaderCircle, LockKeyhole, RefreshCw, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import apiClient from '@/shared/api/api-client';
import type { useRestrictedPostAccess } from '../model/useRestrictedPostAccess';

type Access = ReturnType<typeof useRestrictedPostAccess>;

const actionClass =
  'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-surface-900 px-4 py-2 text-sm font-semibold text-white hover:bg-surface-800 active:bg-surface-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700';

export function RestrictedOverlay({ post, state, refresh }: Access) {
  const pathname = usePathname();
  const request = useMutation({
    mutationFn: () => apiClient.post('/access-requests', { postId: post.id, message: null }),
    // 연결이 돌아와도 이전 계정의 요청을 자동으로 보내지 않는다.
    networkMode: 'always',
    retry: false,
  });

  const loading = state === 'checking';
  const failed = state === 'error' || request.isError;
  const pending = state === 'pending' || request.isSuccess;
  const Icon = loading ? LoaderCircle : failed ? TriangleAlert : pending ? Clock3 : LockKeyhole;
  function title() {
    if (loading) return '열람 권한 확인 중';
    if (state === 'error') return '열람 권한을 확인하지 못했습니다.';
    if (request.isError) return '열람 요청이 접수됐는지 확인하지 못했습니다.';
    return pending ? '승인 대기 중' : '열람 승인이 필요한 글입니다.';
  }

  return (
    <section className="mb-12 flex flex-col gap-4 border-b border-surface-200 pb-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3" role={failed ? 'alert' : 'status'}>
        <Icon
          aria-hidden
          size={19}
          className={`mt-0.5 shrink-0 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`}
        />
        <div className="min-w-0 space-y-1 break-keep wrap-anywhere">
          <h2 className="font-semibold text-surface-900">{title()}</h2>
          {pending && (
            <p className="text-sm leading-6 text-surface-600">
              관리자가 승인하면 이 페이지에서 본문을 읽을 수 있습니다.
            </p>
          )}
        </div>
      </div>
      {loading ? null : state === 'anonymous' ? (
        <Link href={'/login?redirect=' + encodeURIComponent(pathname)} className={actionClass}>
          로그인 후 열람 요청
        </Link>
      ) : failed || pending ? (
        <button
          type="button"
          className={actionClass}
          onClick={() => {
            request.reset();
            refresh();
          }}
        >
          <RefreshCw size={16} aria-hidden />
          {pending ? '승인 상태 확인' : '다시 확인'}
        </button>
      ) : (
        <button
          type="button"
          className={`${actionClass} disabled:cursor-not-allowed disabled:opacity-60`}
          disabled={request.isPending}
          onClick={() => request.mutate()}
        >
          {request.isPending ? '요청 중' : '열람 요청하기'}
        </button>
      )}
    </section>
  );
}
