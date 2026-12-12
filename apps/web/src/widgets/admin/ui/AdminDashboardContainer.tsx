'use client';

import { useQuery } from '@tanstack/react-query';
import { useCategories } from '@/entities/category';
import { fetchChatRooms } from '@/entities/chat';
import { useFeeds } from '@/entities/feed';
import { useAdminPosts } from '@/entities/post';
import { useTags } from '@/entities/tag';
import { useViewer } from '@/entities/user';
import { useAllVaultNotes } from '@/entities/vault';
import { AdminActionLink, AdminPage, AdminPageHeader } from '@/shared/ui/AdminPage';
import { AdminPageVisitSection } from './analytics/AdminPageVisitSection';
import { AdminUserStatsSection } from './analytics/AdminUserStatsSection';
import { DashboardAttention } from './dashboard/DashboardAttention';
import { DashboardRecentPosts } from './dashboard/DashboardRecentPosts';
import { DashboardShortcuts } from './dashboard/DashboardShortcuts';
import { DashboardStatGrid } from './dashboard/DashboardStatGrid';
import { AgentUsage } from './dashboard/AgentUsage';

const SECTION_TITLE = 'text-lg font-bold text-surface-900';

export function AdminDashboardContainer() {
  const { role } = useViewer();
  const { data: postsData } = useAdminPosts(0, 5);
  const { data: categories } = useCategories();
  const { data: feedsData } = useFeeds({ page: 0, size: 1 });
  const { data: vaultData } = useAllVaultNotes(0, 1);
  const { data: tagsData } = useTags();
  const { data: chatRooms } = useQuery({
    queryKey: ['admin', 'chat', 'rooms'],
    queryFn: fetchChatRooms,
    refetchInterval: 30000,
  });

  const stats = [
    { name: '전체 포스트', value: postsData?.totalElements, link: '/admin/posts' },
    { name: '카테고리', value: categories?.length, link: '/admin/categories' },
    { name: '피드', value: feedsData?.totalElements, link: '/admin/feed' },
    { name: 'Vault 노트', value: vaultData?.totalElements, link: '/admin/vault' },
    { name: '태그', value: tagsData?.length, link: '/admin/tags' },
    { name: '채팅 방', value: chatRooms?.length, link: '/admin/chat' },
    {
      name: '총 메시지',
      value: chatRooms?.reduce((sum, room) => sum + room.messageCount, 0),
      link: '/admin/chat',
    },
  ];

  return (
    <AdminPage width="wide">
      <AdminPageHeader
        title="관리자 대시보드"
        actions={
          <>
            <AdminActionLink href="/admin/posts/new">새 포스트</AdminActionLink>
            <AdminActionLink href="/admin/feed/new" variant="secondary">
              새 피드
            </AdminActionLink>
            <AdminActionLink href="/admin/vault/new" variant="secondary">
              새 노트
            </AdminActionLink>
          </>
        }
      />

      <DashboardAttention />
      <DashboardStatGrid stats={stats} />
      {role === 'ADMIN' && <AgentUsage />}
      <DashboardRecentPosts posts={postsData?.content || []} />

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className={SECTION_TITLE}>가입자 현황</h2>
        </div>
        <AdminUserStatsSection />
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className={SECTION_TITLE}>페이지 방문 추이</h2>
        </div>
        <AdminPageVisitSection />
      </section>
      <DashboardShortcuts />
    </AdminPage>
  );
}
