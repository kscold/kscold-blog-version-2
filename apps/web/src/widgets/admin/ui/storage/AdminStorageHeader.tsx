import { AdminPageHeader } from '@/shared/ui/AdminPage';
import Button from '@/shared/ui/Button';

interface AdminStorageHeaderProps {
  bucket?: string;
  disabled: boolean;
  onRefresh: () => void;
}

export function AdminStorageHeader({ bucket, disabled, onRefresh }: AdminStorageHeaderProps) {
  return (
    <AdminPageHeader
      eyebrow="Storage"
      title="스토리지"
      description={`버킷: ${bucket || 'blog'}`}
      actions={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => onRefresh()}
          data-testid="admin-storage-refresh"
        >
          새로고침
        </Button>
      }
    />
  );
}
