'use client';

import { useQuery } from '@tanstack/react-query';
import { useViewer, useAuthStore } from '@/entities/user';
import apiClient from '@/shared/api/api-client';
import type { Post } from '@/shared/model/types/blog';

interface MyRequest {
  postId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

async function checkAccess(post: Post, signal: AbortSignal) {
  const latest = await apiClient.get<Post>('/posts/slug/' + encodeURIComponent(post.slug), {
    signal,
  });
  if (!latest || latest.id !== post.id) throw new Error('글을 확인할 수 없습니다.');
  if (typeof latest.content === 'string') return { post: latest, pending: false };
  if (!latest.restricted || latest.content !== null)
    throw new Error('본문 응답이 올바르지 않습니다.');

  // 요청 상태는 안내에만 사용한다. 본문은 글 API가 열람을 허용한 경우에만 표시한다.
  const requests = await apiClient.get<MyRequest[]>('/access-requests/me', { signal });
  const pending = requests.some(item => item.postId === post.id && item.status === 'PENDING');
  return { post: latest, pending };
}

export function useRestrictedPostAccess(post: Post) {
  const { isAuthenticated, user, role } = useViewer();
  const hydrated = useAuthStore(state => state.hasHydrated);
  const needsCheck = isAuthenticated && post.content === null;
  const viewer = user?.id ?? (isAuthenticated ? 'session' : 'anonymous');
  const check = useQuery({
    queryKey: ['restricted-post', post.id, post.slug, viewer, role],
    enabled: needsCheck && hydrated,
    queryFn: ({ signal }) => checkAccess(post, signal),
    networkMode: 'always',
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });

  const current = needsCheck && hydrated && check.isSuccess ? check.data : undefined;
  const access = { post: current?.post ?? post, viewer, refresh: () => void check.refetch() };
  if (!isAuthenticated) return { ...access, state: 'anonymous' as const };
  if (!needsCheck) return { ...access, state: 'open' as const };
  if (!hydrated || check.isFetching || check.isPending) {
    return { ...access, state: 'checking' as const };
  }
  if (check.isError) return { ...access, state: 'error' as const };
  return { ...access, state: current?.pending ? ('pending' as const) : ('ready' as const) };
}
