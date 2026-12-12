'use client';

import { useAdminPosts } from '@/entities/post';
import { useViewer } from '@/entities/user';
import { useDashboardAttention } from '../api/useDashboardAttention';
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
  const attention = useDashboardAttention();
  const summary = attention.data;
  const stats = [
    { name: '전체 포스트', value: postsData?.totalElements, link: '/admin/posts' },
    { name: '카테고리', value: summary?.categories, link: '/admin/categories' },
    { name: '전체 피드', value: summary?.feeds, link: '/admin/feed' },
    { name: 'Vault 노트', value: summary?.vaultNotes, link: '/admin/vault' },
    { name: '태그', value: summary?.tags, link: '/admin/tags' },
    { name: '채팅방', value: summary?.chatRooms, link: '/admin/chat' },
    {
      name: '총 메시지',
      value: summary?.messages,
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

      <DashboardAttention {...attention} />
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
