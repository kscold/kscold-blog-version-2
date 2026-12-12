'use client';

import { Search } from 'lucide-react';
import { PUBLIC_SEARCH_QUERY_MAX_LENGTH } from '@/shared/lib/search';

interface BlogSearchFormProps {
  query: string;
  onChange: (query: string) => void;
  onSubmit: () => void;
}

export function BlogSearchForm({ query, onChange, onSubmit }: BlogSearchFormProps) {
  return (
    <form
      className="relative mx-auto mb-4 max-w-2xl"
      onSubmit={event => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <BlogSearchInput query={query} onChange={onChange} />
      <button
        type="submit"
        aria-label="포스트 검색"
        className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-surface-600 hover:text-surface-900 transition-colors"
      >
        <Search size={21} aria-hidden="true" />
      </button>
    </form>
  );
}

function BlogSearchInput({ query, onChange }: Pick<BlogSearchFormProps, 'query' | 'onChange'>) {
  return (
    <input
      type="search"
      aria-label="포스트 검색어"
      enterKeyHint="search"
      maxLength={PUBLIC_SEARCH_QUERY_MAX_LENGTH}
      value={query}
      onChange={event => onChange(event.target.value)}
      placeholder="포스트 검색..."
      className="w-full px-5 py-3 pr-14 bg-white border border-surface-500/85 rounded-full text-surface-900 placeholder:text-surface-500 shadow-xs focus:outline-hidden focus:ring-1 focus:ring-surface-900 focus:border-surface-900 transition-colors"
    />
  );
}
