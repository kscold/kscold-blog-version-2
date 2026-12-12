'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { AdminActionLink, AdminPage, AdminPageHeader } from '@/shared/ui/AdminPage';
import { PostsTable } from './PostsTable';
import { useAdminPosts } from '../../api/useAdminPosts';

export function AdminPostsSection() {
  const {
    posts,
    totalPages,
    page,
    setPage,
    isLoading,
    isError,
    refetch,
    query,
    status,
    filter,
    total,
    handleDelete,
  } = useAdminPosts();

  const [phrase, setPhrase] = useState('');
  function clear() {
    setPhrase('');
    filter('', '');
  }
  return (
    <AdminPage width="wide">
      <AdminPageHeader
        title="포스트 관리"
        actions={
          <>
            <AdminActionLink href="/admin/posts/import" variant="secondary">
              MD 가져오기
            </AdminActionLink>
            <AdminActionLink href="/admin/posts/new">새 포스트</AdminActionLink>
          </>
        }
      />

      <form
        role="search"
        aria-label="포스트 검색"
        onSubmit={event => {
          event.preventDefault();
          filter(phrase, status);
        }}
        className="flex flex-wrap items-center gap-2 border-y border-surface-200 py-3"
      >
        <div className="flex w-full gap-2 sm:w-auto sm:flex-1">
          <input
            type="search"
            value={phrase}
            placeholder="제목 또는 글 주소"
            maxLength={100}
            aria-label="제목 또는 글 주소"
            onChange={event => setPhrase(event.target.value)}
            className="min-w-0 flex-1 rounded-md px-3 text-sm"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-surface-900 px-4 text-sm font-semibold text-white"
          >
            <Search aria-hidden size={16} />
            검색
          </button>
        </div>
        <select
          className="min-h-11 rounded-md bg-white px-3 text-sm"
          aria-label="발행 상태 필터"
          value={status}
          onChange={event => filter(phrase, event.target.value as typeof status)}
        >
          <option value="">전체 상태</option>
          <option value="DRAFT">초안</option>
          <option value="PUBLISHED">발행</option>
          <option value="ARCHIVED">보관</option>
        </select>
        {(query || status || phrase) && (
          <button
            type="button"
            onClick={clear}
            className="min-h-11 px-2 text-sm font-semibold text-sky-800"
          >
            초기화
          </button>
        )}
        {typeof total === 'number' && (
          <span role="status" className="ml-auto text-sm text-surface-600">
            {total.toLocaleString('ko-KR')}건
          </span>
        )}
      </form>
      {isError ? (
        <div role="alert" className="py-6">
          포스트를 불러오지 못했어요.{' '}
          <button type="button" onClick={() => void refetch()} className="min-h-11 px-2 underline">
            다시 불러오기
          </button>
        </div>
      ) : !isLoading && (query || status) && posts.length === 0 ? (
        <p className="py-10 text-center text-surface-700">조건에 맞는 글이 없습니다.</p>
      ) : isLoading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : (
        <PostsTable
          posts={posts}
          totalPages={totalPages}
          page={page}
          onPageChange={setPage}
          onDelete={handleDelete}
        />
      )}
    </AdminPage>
  );
}
