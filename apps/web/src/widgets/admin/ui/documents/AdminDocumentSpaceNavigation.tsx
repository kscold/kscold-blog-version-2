import { ADMIN_JOBS } from '@/shared/config/adminNavigation';
import { DOCUMENT_SPACES } from '../../lib/adminDocumentSpaces';
import type { AdminDocumentSpace } from '../../model/adminDocumentTypes';

export function AdminDocumentSpaceNavigation({ active }: { active: AdminDocumentSpace }) {
  return (
    <nav aria-label="문서 관리 공간" className="grid grid-cols-2 gap-2 md:grid-cols-5">
      {Object.values(DOCUMENT_SPACES).map(space => (
        <a
          key={space.id}
          href={space.href}
          aria-current={space.id === active ? 'page' : undefined}
          data-testid={`admin-document-space-${space.id}`}
          className={`flex min-h-12 items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold transition-colors ${
            space.id === active
              ? 'border-surface-900 bg-surface-900 text-white'
              : 'border-surface-200 bg-white text-surface-600 hover:border-surface-300 hover:text-surface-900'
          }`}
        >
          {space.navigationLabel}
        </a>
      ))}
      <a
        href={ADMIN_JOBS.href}
        className="col-span-2 flex min-h-12 items-center justify-center rounded-xl border border-surface-200 bg-white px-3 py-3 text-sm font-semibold text-surface-600 hover:border-surface-300 hover:text-surface-900 md:col-span-1"
      >
        {ADMIN_JOBS.label}
      </a>
    </nav>
  );
}
