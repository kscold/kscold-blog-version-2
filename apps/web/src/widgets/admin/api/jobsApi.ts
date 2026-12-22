import { apiClient } from '@/shared/api/api-client';
import type { JobDetail, JobDraft, JobRow } from '../model/jobTypes';

const ROOT = '/admin/job-applications';

interface JobPage {
  content: JobRow[];
  totalPages: number;
}

// 개인정보가 포함된 검색어는 요청 주소나 브라우저 기록에 남기지 않는다.
export async function fetchJobRows(signal: AbortSignal) {
  const entries = new Map<string, JobRow>();
  let page = 0;
  let totalPages = 1;
  while (page < totalPages) {
    const result = await apiClient.get<JobPage>(`${ROOT}?page=${page}&size=100`, { signal });
    for (const row of result.content) entries.set(row.id, row);
    totalPages = result.totalPages;
    page++;
  }
  return Array.from(entries.values());
}

export function fetchJob(id: string, signal: AbortSignal) {
  return apiClient.get<JobDetail>(`${ROOT}/${encodeURIComponent(id)}`, { signal });
}

export function saveJob(draft: JobDraft, original?: JobDetail) {
  const data = {
    posting: draft.posting,
    progress: draft.progress,
    submittedText: draft.submittedText,
    materials: draft.materials.map(({ label, purpose, documentId, url }) => ({
      label,
      purpose,
      documentId,
      url,
    })),
  };
  return original
    ? apiClient.put<JobDetail>(`${ROOT}/${encodeURIComponent(original.id)}`, {
        ...data,
        version: original.version,
      })
    : apiClient.post<JobDetail>(ROOT, data);
}
