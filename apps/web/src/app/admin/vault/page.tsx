import { Suspense } from 'react';
import { AdminVaultContainer } from '@/widgets/admin/vault';

export default function AdminVaultPage() {
  return (
    <Suspense fallback={<p role="status">불러오는 중입니다.</p>}>
      <AdminVaultContainer />
    </Suspense>
  );
}
