import type { Metadata } from 'next';
import { JobApplications } from '@/widgets/admin/jobs';

export const metadata: Metadata = { title: { absolute: '채용 공고 | KSCOLD' } };

export default function AdminJobsPage() {
  return <JobApplications />;
}
