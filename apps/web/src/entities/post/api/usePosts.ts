import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/api-client';
import { normalizePublicSearchQuery } from '@/shared/lib/search';
import type { Post, PostSummary } from '@/shared/model/types/blog';
import { PageResponse } from '@/shared/model/types/api';

interface UsePostsOptions {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  initialData?: PageResponse<PostSummary>;
  enabled?: boolean;
}

export function usePosts(options: UsePostsOptions = {}) {
  const {
    page = 0,
    size = 10,
    sortBy = 'publishedAt',
    sortDirection = 'desc',
    initialData,
    enabled = true,
  } = options;

  return useQuery({
    queryKey: ['posts', { page, size, sortBy, sortDirection }],
    queryFn: () =>
      apiClient.get<PageResponse<PostSummary>>(
        `/posts?page=${page}&size=${size}&sortBy=${sortBy}&sortDirection=${sortDirection}`
      ),
    initialData,
    enabled,
  });
}

export function useAdminPosts(
  page: number = 0,
  size: number = 20,
  query = '',
  status: Post['status'] | '' = ''
) {
  return useQuery({
    queryKey: ['posts', 'admin', { page, size, query, status }],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({
        page: String(page),
        size: String(size),
        summary: 'true',
      });
      if (query) params.set('query', query);
      if (status) params.set('status', status);
      return apiClient.get<PageResponse<PostSummary>>('/posts/admin?' + params.toString(), {
        signal,
      });
    },
  });
}

export function usePost(slug: string) {
  return useQuery({
    queryKey: ['posts', slug],
    queryFn: () => apiClient.get<Post>(`/posts/slug/${slug}`),
    enabled: !!slug,
  });
}

export function useFeaturedPosts(limit: number = 5) {
  return useQuery({
    queryKey: ['posts', 'featured', limit],
    queryFn: () => apiClient.get<PostSummary[]>(`/posts/featured?limit=${limit}`),
  });
}

interface UsePostsByCategoryOptions {
  categoryId: string;
  page?: number;
  size?: number;
  initialData?: PageResponse<PostSummary>;
}

export function usePostsByCategory(options: UsePostsByCategoryOptions) {
  const { categoryId, page = 0, size = 10, initialData } = options;

  return useQuery({
    queryKey: ['posts', 'category', categoryId, { page, size }],
    queryFn: () =>
      apiClient.get<PageResponse<PostSummary>>(
        `/posts/category/${categoryId}?page=${page}&size=${size}`
      ),
    enabled: !!categoryId,
    initialData,
  });
}

interface UsePostsByTagOptions {
  tagId: string;
  sort?: 'latest' | 'popular';
  page?: number;
  size?: number;
  initialData?: PageResponse<PostSummary>;
}

export function usePostsByTag(options: UsePostsByTagOptions) {
  const { tagId, page = 0, size = 10, sort = 'latest', initialData } = options;

  return useQuery({
    queryKey: ['posts', 'tag', tagId, { page, size, sort }],
    queryFn: () =>
      apiClient.get<PageResponse<PostSummary>>(
        `/posts/tag/${tagId}?page=${page}&size=${size}&sort=${sort}`
      ),
    enabled: !!tagId,
    initialData,
  });
}

export function useSearchPosts(query: string, page: number = 0, size: number = 10) {
  const normalizedQuery = normalizePublicSearchQuery(query);

  return useQuery({
    queryKey: ['posts', 'search', normalizedQuery, { page, size }],
    queryFn: () =>
      apiClient.get<PageResponse<PostSummary>>(
        `/posts/search?q=${encodeURIComponent(normalizedQuery)}&page=${page}&size=${size}`
      ),
    enabled: normalizedQuery.length > 0,
  });
}

export function useAdminPost(id: string) {
  return useQuery({
    queryKey: ['posts', 'admin', id],
    queryFn: () => apiClient.get<Post>(`/posts/${id}`),
    enabled: !!id,
  });
}
