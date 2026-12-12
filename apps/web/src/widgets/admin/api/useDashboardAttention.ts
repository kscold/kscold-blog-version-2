'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/api-client';

interface DashboardSummary {
  categories: number | null;
  tags: number | null;
  feeds: number | null;
  vaultNotes: number | null;
  accessRequests: number | null;
  adminNightRequests: number | null;
  unsettled: number | null;
  settlementLimit: number;
  chatRooms: number | null;
  messages: number | null;
}

interface AttentionItem {
  key: string;
  label: string;
  hint: string;
  href: string;
  count: number;
}

interface AttentionSource {
  key: string;
  label: string;
  hint: string;
  href: string;
  /** 불러오지 못했으면 undefined. 틀린 0건을 보여주지 않으려고 구분한다. */
  count: number | undefined;
}

/**
 * 대시보드 첫 줄에 올릴 "지금 처리할 일"을 모은다.
 * 건수를 못 불러온 항목은 빼고, 실제로 남은 일이 있는 항목만 돌려준다.
 */
export function useDashboardAttention() {
  const { data, isLoading, isFetching, isError, isPaused, refetch } = useQuery({
    queryKey: ['admin', 'dashboard', 'summary'],
    queryFn: ({ signal }) =>
      apiClient.get<DashboardSummary>('/admin/dashboard/summary', { signal }),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  const sources: AttentionSource[] = [
    {
      key: 'access-requests',
      label: '열람 요청',
      hint: '승인을 기다리는 요청',
      href: '/admin/access-requests',
      count: data?.accessRequests ?? undefined,
    },
    {
      key: 'admin-night',
      label: 'Admin Night 신청',
      hint: '검토를 기다리는 신청',
      href: '/admin/admin-night',
      count: data?.adminNightRequests ?? undefined,
    },
    {
      key: 'stack-share',
      label: '공동 구독 정산',
      hint: `최근 ${data?.settlementLimit}건 중 입금 확인 대기`,
      href: '/admin/stack-share',
      count: data?.unsettled ?? undefined,
    },
  ];

  const items: AttentionItem[] = sources.flatMap(source =>
    source.count !== undefined && source.count > 0 ? [{ ...source, count: source.count }] : []
  );

  return {
    items,
    unavailable: sources.filter(source => source.count === undefined).map(source => source.label),
    data,
    isLoading,
    isFetching,
    isStale: (isError || isPaused) && !!data,
    isPaused,
    refetch,
  };
}
