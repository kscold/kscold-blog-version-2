import { AdminPageHeader } from '@/shared/ui/AdminPage';

interface AccessRequestsHeaderProps {
  requestCount: number;
}

export function AccessRequestsHeader({ requestCount }: AccessRequestsHeaderProps) {
  return (
    <AdminPageHeader
      eyebrow="Access"
      title="열람 요청 관리"
      description={`승인 범위는 글 하나 또는 카테고리 전체입니다.`}
      actions={
        <span className="inline-flex w-fit rounded-full bg-surface-900 px-3 py-1.5 text-sm font-bold text-white">
          {requestCount}건 대기
        </span>
      }
    />
  );
}
