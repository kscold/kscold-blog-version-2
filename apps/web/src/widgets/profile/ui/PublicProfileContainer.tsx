'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  type ProfileFeedPage,
  type PublicProfile,
  usePublicProfile,
  useUserFeeds,
} from '@/features/profile';
import { ProfileHeaderCard } from './ProfileHeaderCard';
import { ProfileFeedList } from './ProfileFeedList';

interface Props {
  username: string;
  initialProfile: PublicProfile;
  initialFeeds: ProfileFeedPage | null;
}

export function PublicProfileContainer({ username, initialProfile, initialFeeds }: Props) {
  const { data: profile, isLoading: profileLoading, isError } = usePublicProfile(
    username,
    initialProfile
  );
  const [page, setPage] = useState(0);
  const {
    data: feedsData,
    isLoading: feedsLoading,
    isError: feedsError,
    refetch,
    isFetching,
  } = useUserFeeds({
    username,
    page,
    initialData: page === 0 ? initialFeeds ?? undefined : undefined,
  });
  const feedsUnavailable =
    !feedsData && (feedsError || (page === 0 && initialFeeds === null));

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-surface-300 border-t-surface-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-surface-500 text-lg">사용자를 찾을 수 없습니다.</p>
        <Link href="/feed" className="text-sm text-surface-600 hover:text-surface-900 transition-colors">
          피드로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6">
        {/* 프로필 헤더 */}
        <ProfileHeaderCard profile={profile} />

        {/* 피드 목록 */}
        <ProfileFeedList
          feedsData={feedsData}
          feedsLoading={feedsLoading}
          feedsUnavailable={feedsUnavailable}
          retrying={isFetching}
          onRetry={() => void refetch()}
          page={page}
          setPage={setPage}
        />
      </div>
    </div>
  );
}
