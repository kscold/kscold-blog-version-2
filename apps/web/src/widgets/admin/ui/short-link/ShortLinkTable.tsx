'use client';

import { useState } from 'react';
import type { ShortLink } from '@/features/short-link';

const SHORT_LINK_ORIGIN = 'https://kscold.com/go/';

const formatDateTime = (value?: string | null) =>
  value ? new Date(value).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' }) : '-';

interface ShortLinkTableProps {
  links: ShortLink[];
  onEdit: (link: ShortLink) => void;
  onSelect: (code: string) => void;
}

export function ShortLinkTable({ links, onEdit, onSelect }: ShortLinkTableProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copy = async (code: string) => {
    await navigator.clipboard.writeText(SHORT_LINK_ORIGIN + code);
    setCopiedCode(code);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="text-xs text-surface-400">
          <tr>
            <th className="py-2 pr-3">짧은 주소</th>
            <th className="py-2 pr-3">출처</th>
            <th className="py-2 pr-3 text-right">7일</th>
            <th className="py-2 pr-3 text-right">30일</th>
            <th className="py-2 pr-3 text-right">30일 순방문</th>
            <th className="py-2 pr-3 text-right">전체</th>
            <th className="py-2 pr-3">마지막 클릭</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {links.map(link => (
            <tr key={link.code} className={link.active ? '' : 'opacity-50'}>
              <td className="py-3 pr-3">
                <button
                  type="button"
                  onClick={() => copy(link.code)}
                  className="font-mono font-bold text-surface-900"
                  title="주소 복사"
                >
                  /go/{link.code}
                </button>
                {copiedCode === link.code && (
                  <span className="ml-2 text-xs text-green-600">복사함</span>
                )}
                <p className="mt-1 text-xs text-surface-500">{link.label}</p>
                <p
                  className="max-w-[280px] truncate text-xs text-surface-400"
                  title={link.destinationUrl}
                >
                  → {link.destinationUrl}
                </p>
              </td>
              <td className="py-3 pr-3 text-surface-600">{link.source}</td>
              <td className="py-3 pr-3 text-right font-bold">{link.clicksLast7Days}</td>
              <td className="py-3 pr-3 text-right">{link.clicksLast30Days}</td>
              <td className="py-3 pr-3 text-right">{link.uniqueVisitorDaysLast30Days}</td>
              <td className="py-3 pr-3 text-right">{link.totalClicks}</td>
              <td className="py-3 pr-3 text-xs text-surface-500">
                {formatDateTime(link.lastClickedAt)}
              </td>
              <td className="py-3 text-right">
                <button
                  type="button"
                  onClick={() => onSelect(link.code)}
                  className="mr-3 text-xs font-bold text-primary-600 hover:text-primary-800"
                >
                  분석
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(link)}
                  className="text-xs font-bold text-surface-500 hover:text-surface-900"
                >
                  수정
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
