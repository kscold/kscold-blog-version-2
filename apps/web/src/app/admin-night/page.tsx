import { buildPageMetadata, SITE_URL } from '@/shared/lib/seo';
import { JsonLd } from '@/shared/ui/JsonLd';
import { AdminNightPage, getAdminNightDateKey } from '@/widgets/admin-night';

export const revalidate = 300;

const description =
  '퇴근 후 온라인이나 오프라인으로 모여 각자 할 일을 하는 모임입니다. 이번 주 일정과 참여 신청을 확인하세요.';

export const metadata = buildPageMetadata({
  title: 'Admin Night',
  description,
  path: '/admin-night',
  keywords: ['Admin Night', '어드민 나이트', '바디 더블링', '각할모', '만남'],
});

const adminNightJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  '@id': `${SITE_URL}/admin-night#page`,
  url: `${SITE_URL}/admin-night`,
  name: 'Admin Night',
  description,
  isPartOf: {
    '@id': `${SITE_URL}/#website`,
  },
};

export default function AdminNightRoutePage() {
  const initialDateKey = getAdminNightDateKey(new Date());

  return (
    <>
      <JsonLd id="admin-night-page" data={adminNightJsonLd} />
      <AdminNightPage initialDateKey={initialDateKey} />
    </>
  );
}
