'use client';

import { useState } from 'react';
import { useAdminPosts as useAdminPostsQuery } from '@/entities/post';
import { useDeletePost } from '@/entities/post';
import { useAlert } from '@/shared/model/alertStore';

import type { Post } from '@/shared/model/types/blog';

export function useAdminPosts() {
  const alert = useAlert();
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Post['status'] | ''>('');
  const {
    data: postsData,
    isLoading,
    isError,
    refetch,
  } = useAdminPostsQuery(page, 20, query, status);
  function filter(phrase: string, state: Post['status'] | '') {
    setQuery(phrase.trim());
    setStatus(state);
    setPage(0);
  }
  const deletePost = useDeletePost();

  const posts = postsData?.content || [];
  const totalPages = postsData?.totalPages || 0;

  const handleDelete = async (id: string, title: string) => {
    if (
      !confirm(
        `"${title}" 글을 삭제하시겠습니까? 보관 처리되어 일반 방문자에게 보이지 않게 됩니다.`
      )
    )
      return;
    try {
      await deletePost.mutateAsync(id);
      if (page > 0 && posts.length === 1) setPage(page - 1);
      alert.success('포스트가 삭제되었습니다.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : '알 수 없는 오류';
      alert.error(msg);
    }
  };

  return {
    posts,
    totalPages,
    page,
    setPage,
    isLoading,
    isError,
    refetch,
    handleDelete,
    query,
    status,
    filter,
    total: postsData?.totalElements,
  };
}
