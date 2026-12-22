'use client';

import { useState } from 'react';
import {
  Search,
  LayoutDashboard,
  FileText,
  Newspaper,
  Notebook,
  Folder,
  Tags,
  ChartColumn,
  MessagesSquare,
  KeyRound,
  Users,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Mail,
  Receipt,
  Files,
  Database,
  TestTube,
  FileUser,
  Library,
  BookOpen,
  BriefcaseBusiness,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import {
  ADMIN_HOME,
  ADMIN_NAV_GROUPS,
  findActiveAdminHref,
  type AdminNavItem,
} from '@/shared/config/adminNavigation';

const icons: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  posts: FileText,
  feed: Newspaper,
  vault: Notebook,
  categories: Folder,
  tags: Tags,
  search: ChartColumn,
  chat: MessagesSquare,
  'access-requests': KeyRound,
  users: Users,
  'admin-night': CalendarDays,
  'lecture-feedback': ClipboardList,
  'stack-share': CreditCard,
  'message-deliveries': Mail,
  'payment-preview': Receipt,
  documents: Files,
  jobs: BriefcaseBusiness,
  storage: Database,
  testing: TestTube,
  resumes: FileUser,
  sources: Library,
  stories: BookOpen,
};

function navLinkClass(active: boolean) {
  return `flex items-center gap-2.5 min-h-10 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    active
      ? 'bg-surface-900 text-white font-bold'
      : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'
  }`;
}

function AdminNavLink({ item, active }: { item: AdminNavItem; active: boolean }) {
  const Icon = icons[item.key] ?? FileText;
  const content = (
    <>
      <Icon aria-hidden size={16} />
      {item.label}
    </>
  );
  const shared = {
    'data-testid': item.sidebarTestId ?? `admin-nav-${item.key}`,
    'aria-current': active ? ('page' as const) : undefined,
    className: navLinkClass(active),
  };
  // 개인 문서는 공개 화면의 외부 스크립트를 이어받지 않도록 전체 페이지 이동으로 연다.
  if (item.hardNavigation) {
    return (
      <a href={item.href} {...shared}>
        {content}
      </a>
    );
  }
  return (
    <Link href={item.href} prefetch={false} {...shared}>
      {content}
    </Link>
  );
}

/** 관리자 화면에서는 공개 카테고리·태그 대신 관리 메뉴를 묶음별로 보여준다. */
export default function SidebarAdminNav({ pathname }: { pathname: string }) {
  const [query, setQuery] = useState('');
  const term = query.replace(/\s/g, '').toLowerCase();
  const groups = ADMIN_NAV_GROUPS.map(group => ({
    ...group,
    items: group.items.filter(item =>
      (group.label + item.label + item.description + item.key)
        .replace(/\s/g, '')
        .toLowerCase()
        .includes(term)
    ),
  })).filter(group => group.items.length);
  const activeHref = findActiveAdminHref(pathname);

  return (
    <nav aria-label="관리자 메뉴" className="space-y-3">
      <label className="relative flex items-center">
        <Search aria-hidden size={16} className="absolute left-3 text-surface-600" />
        <input
          type="search"
          aria-label="관리 메뉴 검색"
          placeholder="메뉴 검색"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Escape' && query) {
              e.stopPropagation();
              setQuery('');
            }
            if (e.key === 'Enter' && !e.nativeEvent.isComposing)
              e.currentTarget.closest('nav')?.querySelector<HTMLAnchorElement>('li a')?.click();
          }}
          className="w-full rounded-md border border-surface-300 bg-white py-2 pl-9 pr-2 text-sm text-surface-900 placeholder:text-surface-600"
        />
      </label>
      {!term && <AdminNavLink item={ADMIN_HOME} active={activeHref === ADMIN_HOME.href} />}
      {!groups.length && (
        <p role="status" className="px-2 text-sm text-surface-600">
          일치하는 메뉴가 없습니다.
        </p>
      )}
      {groups.map(group => (
        <div key={group.key} className="space-y-1.5">
          <p className="px-3 text-xs font-semibold text-surface-600">{group.label}</p>
          <ul className="space-y-0.5">
            {group.items.map(item => (
              <li key={item.key}>
                <AdminNavLink item={item} active={activeHref === item.href} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
