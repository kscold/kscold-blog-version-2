import { ShortLinkContainer } from '@/widgets/admin/short-link';
import { AdminPage, AdminPageHeader } from '@/shared/ui/AdminPage';

export default function AdminShortLinksPage() {
  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="Links"
        title="짧은 주소"
        description="/go/코드 주소를 만들고 채널별로 몇 번 눌렸는지 확인합니다."
      />
      <ShortLinkContainer />
    </AdminPage>
  );
}
